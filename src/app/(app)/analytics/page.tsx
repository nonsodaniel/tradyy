'use client';
import { useState } from 'react';
import useSWR from 'swr';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import PriceChart from '@/components/charts/PriceChart';
import SignalBadge from '@/components/indicators/SignalBadge';
import { PctBadge } from '@/components/ui/Badge';
import { formatCompact } from '@/lib/formatters';
import type { AssetPrice } from '@/types/asset';
import type { TechnicalAnalysis } from '@/types/indicators';
import clsx from 'clsx';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const FEATURED = [
  { symbol: 'BTC',  id: 'bitcoin',  type: 'crypto', label: 'Bitcoin'  },
  { symbol: 'ETH',  id: 'ethereum', type: 'crypto', label: 'Ethereum' },
  { symbol: 'AAPL', id: 'AAPL',     type: 'stock',  label: 'Apple'    },
  { symbol: 'TSLA', id: 'TSLA',     type: 'stock',  label: 'Tesla'    },
];

// ── Inline per-asset signal row ───────────────────────────────────────────────
function AssetSignalRow({ symbol, id, type, label }: { symbol: string; id: string; type: string; label: string }) {
  const { data } = useSWR<TechnicalAnalysis>(
    `/api/indicators?symbol=${symbol}&type=${type}&id=${id}`,
    fetcher,
    { refreshInterval: 120_000, revalidateOnFocus: false }
  );

  const rsiColor =
    data && data.currentRSI >= 70 ? 'var(--down)' :
    data && data.currentRSI <= 30 ? 'var(--up)'   : 'var(--foreground)';

  return (
    <div className="flex items-center justify-between py-2.5 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-md flex items-center justify-center text-xs font-bold"
          style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
        >
          {symbol.charAt(0)}
        </div>
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{label}</p>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>{symbol}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {data ? (
          <>
            <div className="text-right hidden sm:block">
              <p className="text-xs" style={{ color: 'var(--muted)' }}>RSI</p>
              <p className="text-sm font-semibold num" style={{ color: rsiColor }}>
                {data.currentRSI.toFixed(1)}
              </p>
            </div>
            <div className="text-right hidden md:block">
              <p className="text-xs capitalize" style={{ color: 'var(--muted)' }}>{data.trend}</p>
            </div>
            <SignalBadge signal={data.overallSignal.type} size="xs" />
          </>
        ) : (
          <div className="h-5 w-16 rounded animate-pulse" style={{ background: 'var(--surface-2)' }} />
        )}
      </div>
    </div>
  );
}

// ── RSI distribution heatmap ──────────────────────────────────────────────────
function RSIZoneBar({ value }: { value: number }) {
  const zones = [
    { label: 'OS <30',    min: 0,   max: 30,  color: 'var(--up)' },
    { label: 'Neutral',   min: 30,  max: 70,  color: 'var(--accent)' },
    { label: 'OB >70',   min: 70,  max: 100, color: 'var(--down)' },
  ];
  const zone = zones.find((z) => value >= z.min && value < z.max) ?? zones[1];
  const pct = value;

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs" style={{ color: 'var(--muted)' }}>
        <span>0</span>
        <span style={{ color: zone.color }} className="font-semibold">{zone.label}</span>
        <span>100</span>
      </div>
      <div className="relative h-2 rounded-full" style={{ background: 'var(--surface-2)' }}>
        <div
          className="absolute left-0 top-0 bottom-0 rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: zone.color }}
        />
      </div>
      <p className="text-xs text-right font-semibold num" style={{ color: zone.color }}>
        {value.toFixed(1)}
      </p>
    </div>
  );
}

export default function AnalyticsPage() {
  const [selected, setSelected] = useState(FEATURED[0]);

  const { data: cryptos } = useSWR<AssetPrice[]>('/api/prices?type=crypto', fetcher, { refreshInterval: 30_000 });
  const { data: stocks }  = useSWR<AssetPrice[]>('/api/prices?type=stock',  fetcher, { refreshInterval: 60_000 });

  const allPrices = [...(cryptos || []), ...(stocks || [])];

  const topGainers = [...allPrices]
    .filter((a) => a.priceChangePct24h > 0)
    .sort((a, b) => b.priceChangePct24h - a.priceChangePct24h)
    .slice(0, 5);

  const topLosers = [...allPrices]
    .filter((a) => a.priceChangePct24h < 0)
    .sort((a, b) => a.priceChangePct24h - b.priceChangePct24h)
    .slice(0, 5);

  const topVolume = [...allPrices]
    .sort((a, b) => (b.volume24h || 0) - (a.volume24h || 0))
    .slice(0, 5);

  // Fetch selected asset indicators for RSI zones display
  const { data: selectedIndicators } = useSWR<TechnicalAnalysis>(
    `/api/indicators?symbol=${selected.symbol}&type=${selected.type}&id=${selected.id}`,
    fetcher,
    { refreshInterval: 120_000, revalidateOnFocus: false }
  );

  return (
    <div className="space-y-5 max-w-screen-2xl mx-auto">
      <div>
        <h1 className="text-xl font-semibold" style={{ color: 'var(--foreground)' }}>
          Analytics
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
          Performance, trends, and technical signals
        </p>
      </div>

      {/* ── Market Signals ─────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Market Signals</CardTitle></CardHeader>
          <div>
            {FEATURED.map((f) => (
              <AssetSignalRow key={f.id} {...f} />
            ))}
          </div>
        </Card>

        {/* RSI zones for selected asset */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <CardTitle>RSI Zones</CardTitle>
              <div className="flex items-center gap-1">
                {FEATURED.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setSelected(f)}
                    className={clsx(
                      'text-xs px-2 py-1 rounded transition-fast',
                      selected.id === f.id
                        ? 'bg-[var(--surface-2)] text-[var(--foreground)]'
                        : 'text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]'
                    )}
                  >
                    {f.symbol}
                  </button>
                ))}
              </div>
            </div>
          </CardHeader>
          {selectedIndicators ? (
            <div className="space-y-5">
              <div>
                <p className="text-xs mb-2" style={{ color: 'var(--muted)' }}>RSI (14)</p>
                <RSIZoneBar value={selectedIndicators.currentRSI} />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg p-3 text-center" style={{ background: 'var(--surface-2)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>Trend</p>
                  <p className="text-sm font-medium capitalize" style={{ color: 'var(--foreground)' }}>
                    {selectedIndicators.trend}
                  </p>
                </div>
                <div className="rounded-lg p-3 text-center" style={{ background: 'var(--surface-2)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>Signal</p>
                  <div className="flex justify-center">
                    <SignalBadge signal={selectedIndicators.overallSignal.type} size="xs" />
                  </div>
                </div>
                <div className="rounded-lg p-3 text-center" style={{ background: 'var(--surface-2)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>Volume</p>
                  <p className="text-sm font-medium capitalize" style={{ color: 'var(--foreground)' }}>
                    {selectedIndicators.volumeTrend}
                  </p>
                </div>
              </div>
              <div className="p-3 rounded-lg" style={{ background: 'var(--surface-2)' }}>
                <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>ML Next Price</p>
                <div className="flex items-center justify-between">
                  <span
                    className={clsx(
                      'text-sm font-semibold num',
                      selectedIndicators.prediction.direction === 'up'
                        ? 'text-[var(--up)]' : 'text-[var(--down)]'
                    )}
                  >
                    ${selectedIndicators.prediction.nextPrice < 1
                      ? selectedIndicators.prediction.nextPrice.toFixed(4)
                      : selectedIndicators.prediction.nextPrice.toFixed(2)}
                  </span>
                  <span
                    className={clsx(
                      'text-xs num',
                      selectedIndicators.prediction.direction === 'up'
                        ? 'text-[var(--up)]' : 'text-[var(--down)]'
                    )}
                  >
                    {selectedIndicators.prediction.direction === 'up' ? '+' : ''}
                    {selectedIndicators.prediction.percentageChange.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-8 rounded animate-pulse" style={{ background: 'var(--surface-2)' }} />
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* ── Asset selector + Price Chart ───────────────────────────── */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 flex-wrap">
            {FEATURED.map((f) => (
              <button
                key={f.id}
                onClick={() => setSelected(f)}
                className={clsx(
                  'px-3 py-1.5 rounded text-sm font-medium transition-fast',
                  selected.id === f.id
                    ? 'bg-[var(--surface-2)] text-[var(--foreground)]'
                    : 'text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)]'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <PriceChart
          symbol={selected.symbol}
          assetClass={selected.type}
          coinId={selected.id}
          height={350}
          defaultRange="1M"
        />
      </Card>

      {/* ── Movers / Volume ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader><CardTitle>Top Gainers</CardTitle></CardHeader>
          <div className="space-y-2.5">
            {topGainers.map((a) => (
              <div key={a.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded text-xs font-bold flex items-center justify-center"
                    style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
                  >
                    {a.symbol.charAt(0)}
                  </div>
                  <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{a.symbol}</span>
                </div>
                <PctBadge value={a.priceChangePct24h} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader><CardTitle>Top Losers</CardTitle></CardHeader>
          <div className="space-y-2.5">
            {topLosers.map((a) => (
              <div key={a.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded text-xs font-bold flex items-center justify-center"
                    style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
                  >
                    {a.symbol.charAt(0)}
                  </div>
                  <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{a.symbol}</span>
                </div>
                <PctBadge value={a.priceChangePct24h} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader><CardTitle>Highest Volume</CardTitle></CardHeader>
          <div className="space-y-2.5">
            {topVolume.map((a) => (
              <div key={a.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded text-xs font-bold flex items-center justify-center"
                    style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
                  >
                    {a.symbol.charAt(0)}
                  </div>
                  <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{a.symbol}</span>
                </div>
                <span className="text-sm num" style={{ color: 'var(--muted)' }}>
                  ${formatCompact(a.volume24h)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
