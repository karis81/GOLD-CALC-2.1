import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, createSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, businessName } = body;
    
    if (!email || !password || !businessName) {
      return NextResponse.json(
        { error: 'Email, password, and business name are required' },
        { status: 400 }
      );
    }
    
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 }
      );
    }
    
    const passwordHash = await hashPassword(password);
    const clientId = `gc_${Math.random().toString(36).substring(2, 15)}`;
    
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        customer: {
          create: {
            clientId,
            businessName,
            tier: 'basic',
            subscriptionActive: false,
            settings: {
              create: {
                allowedDomain: 'localhost',
                defaultCurrency: 'USD',
                defaultLanguage: 'en',
                defaultDiscountPercent: 20,
                karatOverrides: {},
              },
            },
          },
        },
      },
      include: { customer: true },
    });
    
    await createSession(user.id);
    
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        customerId: user.customer?.id,
        clientId: user.customer?.clientId,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Signup failed' },
      { status: 500 }
    );
  }
}
