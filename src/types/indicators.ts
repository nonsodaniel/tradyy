export interface RSIPoint {
  time: number;
  value: number;
}

export interface MACDPoint {
  time: number;
  macd: number;
  signal: number;
  histogram: number;
}

export interface BollingerPoint {
  time: number;
  upper: number;
  middle: number;
  lower: number;
}

export type SignalType = 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';

export interface IndicatorSignal {
  type: SignalType;
  score: number; // -100 to 100
  label: string;
}

export interface TechnicalAnalysis {
  symbol: string;
  currentRSI: number;
  rsiSignal: IndicatorSignal;
  macdSignal: IndicatorSignal;
  bbSignal: IndicatorSignal;
  overallSignal: IndicatorSignal;
  trend: 'uptrend' | 'downtrend' | 'sideways';
  momentum: number; // -100 to 100
  prediction: {
    nextPrice: number;
    confidence: number; // 0-100
    direction: 'up' | 'down';
    percentageChange: number;
  };
  rsi: RSIPoint[];
  macd: MACDPoint[];
  bb: BollingerPoint[];
  support: number;
  resistance: number;
  avgVolume: number;
  volumeTrend: 'increasing' | 'decreasing' | 'neutral';
}
