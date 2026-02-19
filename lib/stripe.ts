import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
});

export const SUBSCRIPTION_TIERS = {
  basic: {
    name: 'Basic',
    priceId: process.env.STRIPE_BASIC_PRICE_ID!,
    features: [
      '1 domain',
      '1 user',
      'Discount and per-karat overrides',
      'Logo URL',
      'Currency and language toggle',
      'Audit log',
    ],
  },
  pro: {
    name: 'Pro',
    priceId: process.env.STRIPE_PRO_PRICE_ID!,
    features: [
      'Everything in Basic',
      'Remove "Powered by GoldCalc"',
      'Advanced theme controls',
      'Priority support',
    ],
  },
  enterprise: {
    name: 'Enterprise',
    priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID!,
    features: [
      'Everything in Pro',
      'Custom onboarding',
      'Higher limits (future)',
      'Dedicated account manager',
    ],
  },
};

export async function createCheckoutSession(
  customerId: string,
  tier: 'basic' | 'pro' | 'enterprise',
  returnUrl: string
): Promise<string> {
  const tierConfig = SUBSCRIPTION_TIERS[tier];
  
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [
      {
        price: tierConfig.priceId,
        quantity: 1,
      },
    ],
    success_url: `${returnUrl}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: returnUrl,
    metadata: {
      customerId,
      tier,
    },
  });
  
  return session.url!;
}

export async function createCustomerPortalSession(
  stripeCustomerId: string,
  returnUrl: string
): Promise<string> {
  const session = await stripe.billingPortal.sessions.create({
    customer: stripeCustomerId,
    return_url: returnUrl,
  });
  
  return session.url;
}
