'use client';
import useSWR from 'swr';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import RSIChart from '@/components/charts/RSIChart';
import SignalBadge from '@/components/indicators/SignalBadge';
import type { TechnicalAnalysis } from '@/types/indicators';
import clsx from 'clsx';

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface Props {
  symbol: string;
  type: string;
  id: string;
}

function ScoreBar({ value }: { value: number }) {
  // value: -100 to 100. Bar grows from center.
  const pct = Math.abs(value) / 2; // max 50% each side
  const isPositive = value >= 0;
  return (
    <div className="relative h-1.5 rounded-full" style={{ background: 'var(--surface-2)' }}>
      {/* center marker */}
      <div className="absolute left-1/2 top-0 bottom-0 w-px" style={{ background: 'var(--border)' }} />
      <div
        className="absolute top-0 bottom-0 rounded-full transition-all duration-500"
        style={{
          width:  `${pct}%`,
          left:   isPositive ? '50%' : `${50 - pct}%`,
          background: isPositive ? 'var(--up)' : 'var(--down)',
        }}
      />
    </div>
  );
}

function ConfidenceBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full" style={{ background: 'var(--surface-2)' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${value}%`, background: 'var(--accent)' }}
        />
      </div>
      <span className="text-xs num w-8 text-right" style={{ color: 'var(--muted)' }}>{value}%</span>
    </div>
  );
}

export default function TechnicalPanel({ symbol, type, id }: Props) {
  const { data, isLoading, error } = useSWR<TechnicalAnalysis>(
    `/api/indicators?symbol=${symbol}&type=${type}&id=${id}`,
    fetcher,
    { refreshInterval: 120_000, revalidateOnFocus: false }
  );

  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>Technical Analysis</CardTitle></CardHeader>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-7 rounded animate-pulse" style={{ background: 'var(--surface-2)' }} />
          ))}
        </div>
      </Card>
    );
  }

  if (error || !data || 'error' in data) {
    return (
      <Card>
        <CardHeader><CardTitle>Technical Analysis</CardTitle></CardHeader>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Not enough historical data to compute indicators.
        </p>
      </Card>
    );
  }

  const signals = [
    { label: 'RSI (14)',         signal: data.rsiSignal,  detail: data.currentRSI.toFixed(1) },
    { label: 'MACD',             signal: data.macdSignal, detail: data.macdSignal.label        },
    { label: 'Bollinger Bands',  signal: data.bbSignal,   detail: data.bbSignal.label          },
  ];

  const trendColor =
    data.trend === 'uptrend'   ? 'var(--up)'       :
    data.trend === 'downtrend' ? 'var(--down)'     : 'var(--muted)';

  const rsiColor =
    data.currentRSI >= 70 ? 'var(--down)' :
    data.currentRSI <= 30 ? 'var(--up)'   : 'var(--foreground)';

  return (
    <div className="space-y-4">
      {/* ── Overall signal card ──────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Technical Analysis</CardTitle>
            <SignalBadge signal={data.overallSignal.type} />
          </div>
        </CardHeader>

        <div className="space-y-3 mb-4">
          {signals.map((s) => (
            <div key={s.label} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-sm truncate" style={{ color: 'var(--foreground)' }}>
                  {s.label}
                </span>
                <span className="text-xs" style={{ color: 'var(--muted)' }}>
                  {s.detail}
                </span>
              </div>
              <SignalBadge signal={s.signal.type} size="xs" />
            </div>
          ))}
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--muted)' }}>
            <span>Sell</span>
            <span>Score: {Math.round(data.overallSignal.score)}</span>
            <span>Buy</span>
          </div>
          <ScoreBar value={data.overallSignal.score} />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-lg p-2.5" style={{ background: 'var(--surface-2)' }}>
            <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>Trend</p>
            <p className="text-sm font-medium capitalize" style={{ color: trendColor }}>
              {data.trend}
            </p>
          </div>
          <div className="rounded-lg p-2.5" style={{ background: 'var(--surface-2)' }}>
            <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>Volume</p>
            <p className="text-sm font-medium capitalize" style={{ color: 'var(--foreground)' }}>
              {data.volumeTrend}
            </p>
          </div>
          <div className="rounded-lg p-2.5" style={{ background: 'var(--surface-2)' }}>
            <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>Support</p>
            <p className="text-sm font-medium num" style={{ color: 'var(--up)' }}>
              ${data.support < 1 ? data.support.toFixed(4) : data.support.toFixed(2)}
            </p>
          </div>
          <div className="rounded-lg p-2.5" style={{ background: 'var(--surface-2)' }}>
            <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>Resistance</p>
            <p className="text-sm font-medium num" style={{ color: 'var(--down)' }}>
              ${data.resistance < 1 ? data.resistance.toFixed(4) : data.resistance.toFixed(2)}
            </p>
          </div>
        </div>
      </Card>

      {/* ── ML price prediction ─────────────────────────────────────── */}
      <Card>
        <CardHeader><CardTitle>ML Prediction</CardTitle></CardHeader>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm" style={{ color: 'var(--muted)' }}>Next price estimate</span>
            <span
              className={clsx(
                'text-sm font-semibold num',
                data.prediction.direction === 'up' ? 'text-[var(--up)]' : 'text-[var(--down)]'
              )}
            >
              ${data.prediction.nextPrice < 1
                ? data.prediction.nextPrice.toFixed(4)
                : data.prediction.nextPrice.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm" style={{ color: 'var(--muted)' }}>Expected move</span>
            <span
              className={clsx(
                'text-sm font-medium num',
                data.prediction.direction === 'up' ? 'text-[var(--up)]' : 'text-[var(--down)]'
              )}
            >
              {data.prediction.direction === 'up' ? '+' : ''}{data.prediction.percentageChange.toFixed(2)}%
            </span>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm" style={{ color: 'var(--muted)' }}>Model confidence</span>
            </div>
            <ConfidenceBar value={data.prediction.confidence} />
          </div>
          <p className="text-xs" style={{ color: 'var(--muted-fg, var(--muted))' }}>
            Linear regression on 20-period trend. Not financial advice.
          </p>
        </div>
      </Card>

      {/* ── RSI chart ───────────────────────────────────────────────── */}
      {data.rsi.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>RSI (14)</CardTitle>
              <span className="text-sm font-semibold num" style={{ color: rsiColor }}>
                {data.currentRSI.toFixed(1)}
              </span>
            </div>
          </CardHeader>
          <RSIChart data={data.rsi} height={110} />
          <div className="flex items-center gap-4 mt-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-px" style={{ background: 'rgba(239,68,68,0.6)' }} />
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Overbought (70)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-px" style={{ background: 'rgba(34,197,94,0.6)' }} />
              <span className="text-xs" style={{ color: 'var(--muted)' }}>Oversold (30)</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
