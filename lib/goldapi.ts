const GRAMS_PER_TROY_OUNCE = 31.1034768;

export interface SpotPriceData {
  currency: string;
  spotPerOz: number;
  spotPerGram24k: number;
  updatedAt: string;
}

export async function fetchSpotPrice(currency: 'USD' | 'CAD'): Promise<SpotPriceData> {
  const apiKey = process.env.GOLDAPI_KEY;
  
  if (!apiKey) {
    throw new Error('GOLDAPI_KEY not configured');
  }
  
  try {
    const response = await fetch(`https://www.goldapi.io/api/XAU/${currency}`, {
      headers: {
        'x-access-token': apiKey,
      },
      next: { revalidate: 300 },
    });
    
    if (!response.ok) {
      throw new Error(`GoldAPI request failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    const spotPerOz = data.price;
    const spotPerGram24k = spotPerOz / GRAMS_PER_TROY_OUNCE;
    
    return {
      currency,
      spotPerOz,
      spotPerGram24k,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error fetching gold spot price:', error);
    throw new Error('Unable to fetch current gold price');
  }
}

export const KARAT_PURITIES: Record<string, number> = {
  '9k': 0.375,
  '10k': 0.4167,
  '14k': 0.585,
  '18k': 0.75,
  '21k': 0.875,
  '22k': 0.9167,
  '24k': 1.0,
};

export const SUPPORTED_KARATS = Object.keys(KARAT_PURITIES);

export function calculatePayoutPerGram(
  spotPerGram24k: number,
  karat: string,
  discountPercent: number
): number {
  const purityFactor = KARAT_PURITIES[karat] || 1.0;
  const payoutPercent = (100 - discountPercent) / 100;
  return spotPerGram24k * purityFactor * payoutPercent;
}
