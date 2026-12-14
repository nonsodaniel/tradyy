import type { OHLCVData } from '@/types/asset';
import type { RSIPoint, MACDPoint, BollingerPoint } from '@/types/indicators';

// ── EMA ─────────────────────────────────────────────────────────────────────
// Returns array of length (values.length - period + 1)
// ema[0] = SMA of first `period` values, ema[k] corresponds to values[period-1+k]
export function computeEMA(values: number[], period: number): number[] {
  if (values.length < period) return [];
  const k = 2 / (period + 1);
  const ema: number[] = [];
  const seed = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  ema.push(seed);
  for (let i = period; i < values.length; i++) {
    ema.push(values[i] * k + ema[ema.length - 1] * (1 - k));
  }
  return ema;
}

// ── SMA ─────────────────────────────────────────────────────────────────────
export function computeSMA(values: number[], period: number): number[] {
  if (values.length < period) return [];
  const sma: number[] = [];
  for (let i = period - 1; i < values.length; i++) {
    const slice = values.slice(i - period + 1, i + 1);
    sma.push(slice.reduce((a, b) => a + b, 0) / period);
  }
  return sma;
}

// ── RSI (Wilder's smoothing, 14-period) ─────────────────────────────────────
export function computeRSI(candles: OHLCVData[], period = 14): RSIPoint[] {
  if (candles.length < period + 1) return [];

  const closes = candles.map((c) => c.close);
  const changes = closes.slice(1).map((c, i) => c - closes[i]);

  let avgGain =
    changes.slice(0, period).filter((c) => c > 0).reduce((a, b) => a + b, 0) / period;
  let avgLoss =
    changes
      .slice(0, period)
      .filter((c) => c < 0)
      .map(Math.abs)
      .reduce((a, b) => a + b, 0) / period;

  const rsiPoints: RSIPoint[] = [];

  // First RSI value at candles[period]
  const rs0 = avgLoss === 0 ? Infinity : avgGain / avgLoss;
  rsiPoints.push({
    time: candles[period].time,
    value: avgLoss === 0 ? 100 : 100 - 100 / (1 + rs0),
  });

  // Wilder's smoothed RSI for remaining candles
  for (let i = period; i < changes.length; i++) {
    const gain = Math.max(changes[i], 0);
    const loss = Math.abs(Math.min(changes[i], 0));
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    const rs = avgLoss === 0 ? Infinity : avgGain / avgLoss;
    rsiPoints.push({
      time: candles[i + 1].time,
      value: avgLoss === 0 ? 100 : 100 - 100 / (1 + rs),
    });
  }

  return rsiPoints;
}

// ── MACD (12/26/9) ───────────────────────────────────────────────────────────
export function computeMACD(
  candles: OHLCVData[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): MACDPoint[] {
  const closes = candles.map((c) => c.close);
  if (closes.length < slowPeriod + signalPeriod) return [];

  const fastEMA = computeEMA(closes, fastPeriod); // length = N - fastPeriod + 1
  const slowEMA = computeEMA(closes, slowPeriod); // length = N - slowPeriod + 1

  // Align: slowEMA[0] ↔ closes[slowPeriod-1]; fastEMA offset by (slowPeriod - fastPeriod)
  const offset = slowPeriod - fastPeriod;
  const macdLine = fastEMA.slice(offset).map((v, i) => v - slowEMA[i]);

  if (macdLine.length < signalPeriod) return [];

  const signalLine = computeEMA(macdLine, signalPeriod);

  // signalLine[i] ↔ candles[startIdx + i]
  const startIdx = candles.length - signalLine.length;
  const macdOffset = macdLine.length - signalLine.length;

  return signalLine.map((sig, i) => ({
    time: candles[startIdx + i].time,
    macd: macdLine[macdOffset + i],
    signal: sig,
    histogram: macdLine[macdOffset + i] - sig,
  }));
}

// ── Bollinger Bands (20-period, 2σ) ─────────────────────────────────────────
export function computeBollingerBands(
  candles: OHLCVData[],
  period = 20,
  stdDevMultiplier = 2
): BollingerPoint[] {
  if (candles.length < period) return [];
  const closes = candles.map((c) => c.close);
  const result: BollingerPoint[] = [];

  for (let i = period - 1; i < closes.length; i++) {
    const slice = closes.slice(i - period + 1, i + 1);
    const mean = slice.reduce((a, b) => a + b, 0) / period;
    const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / period;
    const stdDev = Math.sqrt(variance);
    result.push({
      time: candles[i].time,
      upper: mean + stdDevMultiplier * stdDev,
      middle: mean,
      lower: mean - stdDevMultiplier * stdDev,
    });
  }

  return result;
}

// ── Support / Resistance (last 50 candles) ───────────────────────────────────
export function computeSupportResistance(candles: OHLCVData[]): {
  support: number;
  resistance: number;
} {
  const recent = candles.slice(-50);
  const lows = recent.map((c) => c.low);
  const highs = recent.map((c) => c.high);
  return {
    support: Math.min(...lows),
    resistance: Math.max(...highs),
  };
}

// ── Linear Regression ────────────────────────────────────────────────────────
export function computeLinearRegression(values: number[]): {
  slope: number;
  intercept: number;
  r2: number;
} {
  const n = values.length;
  if (n < 2) return { slope: 0, intercept: values[0] ?? 0, r2: 0 };

  const xs = Array.from({ length: n }, (_, i) => i);
  const sumX = xs.reduce((a, b) => a + b, 0);
  const sumY = values.reduce((a, b) => a + b, 0);
  const sumXY = xs.reduce((a, x, i) => a + x * values[i], 0);
  const sumXX = xs.reduce((a, x) => a + x * x, 0);

  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return { slope: 0, intercept: sumY / n, r2: 0 };

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  const meanY = sumY / n;
  const ssTot = values.reduce((a, y) => a + (y - meanY) ** 2, 0);
  const ssRes = values.reduce(
    (a, y, i) => a + (y - (slope * xs[i] + intercept)) ** 2,
    0
  );
  const r2 = ssTot === 0 ? 1 : Math.max(0, 1 - ssRes / ssTot);

  return { slope, intercept, r2 };
}
