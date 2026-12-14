import { NextRequest, NextResponse } from 'next/server';
import { getCryptoOHLCV } from '@/lib/api/coingecko';
import { getStockOHLCV, toYFSymbol } from '@/lib/api/stocks';
import { analyzeTechnicals } from '@/lib/ml/signals';

const cache = new Map<string, { data: unknown; ts: number }>();
const CACHE_TTL = 120_000; // 2 minutes

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const symbol     = searchParams.get('symbol') || '';
  const type       = searchParams.get('type')   || 'crypto';
  const id         = searchParams.get('id')     || symbol.toLowerCase();

  if (!symbol) {
    return NextResponse.json({ error: 'Symbol required' }, { status: 400 });
  }

  const cacheKey = `indicators-${symbol}-${type}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return NextResponse.json(cached.data, {
      headers: { 'X-Cache': 'HIT', 'Cache-Control': 's-maxage=120, stale-while-revalidate=60' },
    });
  }

  try {
    let candles;
    if (type === 'crypto') {
      candles = await getCryptoOHLCV(id, 90);
    } else {
      const yfSymbol = toYFSymbol(symbol);
      candles = await getStockOHLCV(yfSymbol, '1d', '3mo');
    }

    if (!candles || candles.length < 30) {
      return NextResponse.json({ error: 'Insufficient data' }, { status: 422 });
    }

    const analysis = analyzeTechnicals(candles, symbol);
    cache.set(cacheKey, { data: analysis, ts: Date.now() });

    return NextResponse.json(analysis, {
      headers: { 'Cache-Control': 's-maxage=120, stale-while-revalidate=60' },
    });
  } catch {
    return NextResponse.json({ error: 'Analysis failed' }, { status: 502 });
  }
}
