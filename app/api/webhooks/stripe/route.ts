import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const headersList = headers();
  const signature = headersList.get('stripe-signature');
  
  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }
  
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }
  
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const customerId = session.metadata?.customerId;
        const tier = session.metadata?.tier;
        
        if (customerId && session.customer) {
          await prisma.stripeCustomer.upsert({
            where: { customerId },
            create: {
              customerId,
              stripeCustomerId: session.customer as string,
              stripeSubscriptionId: session.subscription as string,
            },
            update: {
              stripeSubscriptionId: session.subscription as string,
            },
          });
          
          await prisma.customer.update({
            where: { id: customerId },
            data: {
              subscriptionActive: true,
              tier: tier || 'basic',
            },
          });
        }
        break;
      }
      
      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        
        const stripeCustomer = await prisma.stripeCustomer.findUnique({
          where: { stripeCustomerId: subscription.customer as string },
        });
        
        if (stripeCustomer) {
          const isActive = subscription.status === 'active' || subscription.status === 'trialing';
          
          await prisma.customer.update({
            where: { id: stripeCustomer.customerId },
            data: { subscriptionActive: isActive },
          });
        }
        break;
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        
        const stripeCustomer = await prisma.stripeCustomer.findUnique({
          where: { stripeCustomerId: subscription.customer as string },
        });
        
        if (stripeCustomer) {
          await prisma.customer.update({
            where: { id: stripeCustomer.customerId },
            data: { subscriptionActive: false },
          });
        }
        break;
      }
    }
    
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}
