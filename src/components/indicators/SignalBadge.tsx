'use client';
import clsx from 'clsx';
import type { SignalType } from '@/types/indicators';

const CONFIG: Record<SignalType, { label: string; classes: string }> = {
  strong_buy:  { label: 'Strong Buy',  classes: 'bg-[#14532d] text-[#4ade80]' },
  buy:         { label: 'Buy',         classes: 'bg-[#166534] text-[#86efac]' },
  hold:        { label: 'Hold',        classes: 'bg-[var(--surface-2)] text-[var(--muted)]' },
  sell:        { label: 'Sell',        classes: 'bg-[#7f1d1d] text-[#fca5a5]' },
  strong_sell: { label: 'Strong Sell', classes: 'bg-[#991b1b] text-[#f87171]' },
};

interface Props {
  signal: SignalType;
  size?: 'xs' | 'sm';
  showDot?: boolean;
}

export default function SignalBadge({ signal, size = 'sm', showDot = false }: Props) {
  const cfg = CONFIG[signal] ?? CONFIG['hold'];
  const { label, classes } = cfg;
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded font-medium',
        size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5',
        classes
      )}
    >
      {showDot && <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />}
      {label}
    </span>
  );
}
