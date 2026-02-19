import { cookies } from 'next/headers';
import { prisma } from './prisma';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  await prisma.session.create({
    data: {
      token,
      userId,
      expiresAt,
    },
  });

  const cookieStore = cookies();
  
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  });
  
  return token;
}

export async function getSession(): Promise<{ userId: string; customerId: string } | null> {
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get('session');
  
  if (!sessionCookie) {
    return null;
  }
  
  const token = sessionCookie.value;
  
  try {
    const session = await prisma.session.findUnique({
      where: { token },
      include: {
        user: {
          include: {
            customer: true,
          },
        },
      },
    });
    
    if (!session) {
      return null;
    }
    
    if (session.expiresAt < new Date()) {
      await prisma.session.delete({ where: { token } });
      return null;
    }
    
    if (!session.user.customer) {
      return null;
    }
    
    return {
      userId: session.user.id,
      customerId: session.user.customer.id,
    };
  } catch (error) {
    console.error('Session lookup error:', error);
    return null;
  }
}

export async function clearSession(): Promise<void> {
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get('session');
  
  if (sessionCookie) {
    const token = sessionCookie.value;
    try {
      await prisma.session.delete({ where: { token } });
    } catch (error) {
      console.error('Session deletion error:', error);
    }
  }
  
  cookieStore.delete('session');
}
