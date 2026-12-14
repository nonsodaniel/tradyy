import type { OHLCVData } from '@/types/asset';
import type { TechnicalAnalysis, SignalType, IndicatorSignal } from '@/types/indicators';
import {
  computeRSI,
  computeMACD,
  computeBollingerBands,
  computeSupportResistance,
  computeLinearRegression,
} from '@/lib/indicators/technical';

function classifyRSI(rsi: number): IndicatorSignal {
  if (rsi >= 80) return { type: 'strong_sell', score: -100, label: 'Strongly Overbought' };
  if (rsi >= 70) return { type: 'sell',       score: -60,  label: 'Overbought'          };
  if (rsi <= 20) return { type: 'strong_buy', score: 100,  label: 'Strongly Oversold'   };
  if (rsi <= 30) return { type: 'buy',        score: 60,   label: 'Oversold'             };
  if (rsi >= 55) return { type: 'hold',       score: -15,  label: 'Slightly Overbought'  };
  if (rsi <= 45) return { type: 'hold',       score: 15,   label: 'Slightly Oversold'    };
  return { type: 'hold', score: 0, label: 'Neutral' };
}

function classifyMACD(macd: number, signal: number, histogram: number): IndicatorSignal {
  const strength = Math.min(100, Math.abs(histogram / (Math.abs(macd) + 1e-9)) * 100);
  if (macd > signal && histogram > 0) {
    return strength > 10
      ? { type: 'strong_buy', score: 80, label: 'Bullish Crossover' }
      : { type: 'buy',        score: 45, label: 'Bullish'           };
  }
  if (macd < signal && histogram < 0) {
    return strength > 10
      ? { type: 'strong_sell', score: -80, label: 'Bearish Crossover' }
      : { type: 'sell',        score: -45, label: 'Bearish'            };
  }
  return { type: 'hold', score: 0, label: 'Neutral' };
}

function classifyBB(
  close: number,
  upper: number,
  middle: number,
  lower: number
): IndicatorSignal {
  const bandwidth = upper - lower;
  if (bandwidth === 0) return { type: 'hold', score: 0, label: 'Neutral' };
  const position = (close - lower) / bandwidth; // 0=lower band, 1=upper band

  if (position >= 1.0) return { type: 'strong_sell', score: -90, label: 'Above Upper Band'  };
  if (position >= 0.9) return { type: 'sell',        score: -60, label: 'Near Upper Band'   };
  if (position <= 0.0) return { type: 'strong_buy',  score: 90,  label: 'Below Lower Band'  };
  if (position <= 0.1) return { type: 'buy',         score: 60,  label: 'Near Lower Band'   };
  if (position > 0.6)  return { type: 'hold',        score: -15, label: 'Upper Half'         };
  if (position < 0.4)  return { type: 'hold',        score: 15,  label: 'Lower Half'         };
  return { type: 'hold', score: 0, label: 'Mid-Band' };
}

function computeOverall(scores: number[]): IndicatorSignal {
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  let type: SignalType;
  let label: string;
  if (avg >= 70)       { type = 'strong_buy';  label = 'Strong Buy';  }
  else if (avg >= 25)  { type = 'buy';          label = 'Buy';         }
  else if (avg <= -70) { type = 'strong_sell';  label = 'Strong Sell'; }
  else if (avg <= -25) { type = 'sell';          label = 'Sell';        }
  else                 { type = 'hold';          label = 'Hold';        }
  return { type, score: avg, label };
}

export function analyzeTechnicals(candles: OHLCVData[], symbol: string): TechnicalAnalysis {
  // Sort chronologically and strip candles with invalid/zero closes
  const sorted = [...candles]
    .filter((c) => c.close > 0 && isFinite(c.close) && isFinite(c.time))
    .sort((a, b) => a.time - b.time);

  // Deduplicate timestamps (keep last occurrence)
  const seen = new Map<number, OHLCVData>();
  for (const c of sorted) seen.set(c.time, c);
  const validCandles = Array.from(seen.values());

  if (validCandles.length < 15) {
    // Not enough data — return a neutral placeholder
    const last = candles[candles.length - 1] ?? { close: 0, low: 0, high: 0, volume: 0, time: 0 };
    return {
      symbol, currentRSI: 50,
      rsiSignal:     { type: 'hold', score: 0, label: 'Insufficient Data' },
      macdSignal:    { type: 'hold', score: 0, label: 'Insufficient Data' },
      bbSignal:      { type: 'hold', score: 0, label: 'Insufficient Data' },
      overallSignal: { type: 'hold', score: 0, label: 'Insufficient Data' },
      trend: 'sideways', momentum: 0,
      prediction: { nextPrice: last.close, confidence: 0, direction: 'up', percentageChange: 0 },
      rsi: [], macd: [], bb: [],
      support: last.low, resistance: last.high,
      avgVolume: last.volume, volumeTrend: 'neutral',
    };
  }

  const rsiPoints  = computeRSI(validCandles, 14);
  const macdPoints = computeMACD(validCandles);
  const bbPoints   = computeBollingerBands(validCandles, 20);
  const { support, resistance } = computeSupportResistance(validCandles);

  const currentRSI  = rsiPoints[rsiPoints.length - 1]?.value  ?? 50;
  const currentMACD = macdPoints[macdPoints.length - 1];
  const currentBB   = bbPoints[bbPoints.length - 1];
  const lastClose   = validCandles[validCandles.length - 1]?.close ?? 0;

  const rsiSignal  = classifyRSI(currentRSI);
  const macdSignal: IndicatorSignal = currentMACD
    ? classifyMACD(currentMACD.macd, currentMACD.signal, currentMACD.histogram)
    : { type: 'hold', score: 0, label: 'Insufficient Data' };
  const bbSignal: IndicatorSignal = currentBB
    ? classifyBB(lastClose, currentBB.upper, currentBB.middle, currentBB.lower)
    : { type: 'hold', score: 0, label: 'Insufficient Data' };

  const overallSignal = computeOverall([rsiSignal.score, macdSignal.score, bbSignal.score]);

  // Trend: linear regression on last 20 closing prices
  const recentCloses = validCandles.slice(-20).map((c) => c.close);
  const { slope, r2 } = computeLinearRegression(recentCloses);
  const slopeNorm = lastClose > 0 ? (slope / lastClose) * 100 : 0; // slope as % of price

  const trend =
    Math.abs(slopeNorm) < 0.08 ? 'sideways' : slopeNorm > 0 ? 'uptrend' : 'downtrend';
  const momentum = Math.min(100, Math.max(-100, slopeNorm * 15));

  // One-step linear extrapolation
  const nextPrice = lastClose + slope;
  const confidence = Math.min(95, Math.max(10, Math.round(r2 * 100)));
  const percentageChange =
    lastClose > 0 ? ((nextPrice - lastClose) / lastClose) * 100 : 0;

  // Volume trend (recent 5 vs 20-period avg)
  const volumes  = validCandles.slice(-20).map((c) => c.volume);
  const avgVolume = volumes.reduce((a, b) => a + b, 0) / volumes.length;
  const recentVol = volumes.slice(-5).reduce((a, b) => a + b, 0) / 5;
  const volumeTrend =
    recentVol > avgVolume * 1.1 ? 'increasing' :
    recentVol < avgVolume * 0.9 ? 'decreasing' : 'neutral';

  return {
    symbol,
    currentRSI,
    rsiSignal,
    macdSignal,
    bbSignal,
    overallSignal,
    trend,
    momentum,
    prediction: {
      nextPrice,
      confidence,
      direction: nextPrice >= lastClose ? 'up' : 'down',
      percentageChange,
    },
    rsi:  rsiPoints,
    macd: macdPoints,
    bb:   bbPoints,
    support,
    resistance,
    avgVolume,
    volumeTrend,
  };
}
