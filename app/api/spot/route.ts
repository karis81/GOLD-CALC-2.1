import { NextRequest, NextResponse } from 'next/server';
import { fetchSpotPrice } from '@/lib/goldapi';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const currency = searchParams.get('currency') || 'USD';
  
  if (currency !== 'USD' && currency !== 'CAD') {
    return NextResponse.json(
      { error: 'Invalid currency. Must be USD or CAD.' },
      { status: 400 }
    );
  }
  
  try {
    const spotData = await fetchSpotPrice(currency as 'USD' | 'CAD');
    
    return NextResponse.json(spotData, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch (error) {
    console.error('Error in /api/spot:', error);
    return NextResponse.json(
      { error: 'Failed to fetch spot price' },
      { status: 500 }
    );
  }
}
