import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const clientId = searchParams.get('clientId');
  
  if (!clientId) {
    return NextResponse.json(
      { error: 'clientId is required' },
      { status: 400 }
    );
  }
  
  try {
    const customer = await prisma.customer.findUnique({
      where: { clientId },
      include: { settings: true },
    });
    
    if (!customer || !customer.settings) {
      return NextResponse.json(
        { error: 'Client not found' },
        { status: 404 }
      );
    }
    
    if (!customer.subscriptionActive) {
      return NextResponse.json({
        subscriptionActive: false,
        domainAuthorized: false,
        message: 'This calculator is currently unavailable.',
      }, {
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
      });
    }
    
    const referer = request.headers.get('referer') || request.headers.get('origin') || '';
    const requestDomain = extractDomain(referer);
    const allowedDomain = customer.settings.allowedDomain.toLowerCase();
    
    const isLocalhost = requestDomain.includes('localhost') || requestDomain.includes('127.0.0.1');
    const isDomainMatch = requestDomain === allowedDomain || requestDomain.endsWith(`.${allowedDomain}`);
    const domainAuthorized = isLocalhost || isDomainMatch;
    
    if (!domainAuthorized) {
      return NextResponse.json({
        subscriptionActive: true,
        domainAuthorized: false,
        message: 'This widget is not authorized for this domain.',
      }, {
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
      });
    }
    
    const karatOverrides = customer.settings.karatOverrides as Record<string, number>;
    
    return NextResponse.json({
      subscriptionActive: true,
      domainAuthorized: true,
      businessName: customer.businessName,
      tier: customer.tier,
      logoUrl: customer.settings.logoUrl,
      contactUrl: customer.settings.contactUrl,
      theme: {
        bgColor: customer.settings.bgColor,
        cardBgColor: customer.settings.cardBgColor,
        accentColor: customer.settings.accentColor,
        textPrimaryColor: customer.settings.textPrimaryColor,
        textSecondaryColor: customer.settings.textSecondaryColor,
      },
      defaultCurrency: customer.settings.defaultCurrency,
      defaultLanguage: customer.settings.defaultLanguage,
      defaultDiscountPercent: customer.settings.defaultDiscountPercent,
      karatOverrides,
      showPoweredBy: customer.tier === 'basic',
    }, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
  } catch (error) {
    console.error('Error in /api/client:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function extractDomain(url: string): string {
  if (!url) return '';
  
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.toLowerCase();
  } catch {
    return '';
  }
}
