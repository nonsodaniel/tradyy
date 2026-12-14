'use client';
import { useEffect, useRef } from 'react';
import { createChart, ColorType, LineSeries } from 'lightweight-charts';
import { useTheme } from 'next-themes';
import type { RSIPoint } from '@/types/indicators';

interface Props {
  data: RSIPoint[];
  height?: number;
}

function getColors(dark: boolean) {
  return {
    bg:     dark ? '#161616' : '#ffffff',
    grid:   dark ? '#1e1e1e' : '#f0f0f0',
    text:   dark ? '#888888' : '#737373',
    border: dark ? '#262626' : '#e0e0e0',
    rsi:    dark ? '#8b5cf6' : '#7c3aed',
  };
}

export default function RSIChart({ data, height = 100 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme ? resolvedTheme === 'dark' : true;

  useEffect(() => {
    if (!containerRef.current || data.length === 0) return;

    const c = getColors(dark);
    const chart = createChart(containerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: c.bg },
        textColor: c.text,
        fontFamily: 'var(--font-geist-sans), system-ui, sans-serif',
        fontSize: 10,
      },
      grid: {
        vertLines: { color: c.grid },
        horzLines: { color: c.grid },
      },
      crosshair: {
        vertLine: { color: c.border, width: 1, style: 3 },
        horzLine: { color: c.border, width: 1, style: 3 },
      },
      rightPriceScale: { borderColor: c.border, textColor: c.text },
      timeScale: { borderColor: c.border, timeVisible: true, secondsVisible: false },
      handleScroll: false,
      handleScale: false,
      width: containerRef.current.clientWidth,
      height,
    });

    const series = chart.addSeries(LineSeries, {
      color: c.rsi,
      lineWidth: 1,
      priceLineVisible: false,
    });

    // Sort chronologically, deduplicate timestamps, and filter NaN/invalid values
    const seen = new Set<number>();
    const cleanData = [...data]
      .sort((a, b) => a.time - b.time)
      .filter((d) => {
        if (!isFinite(d.time) || !isFinite(d.value) || isNaN(d.value) || seen.has(d.time)) return false;
        seen.add(d.time);
        return true;
      });

    if (cleanData.length === 0) { chart.remove(); return; }

    series.setData(cleanData.map((d) => ({ time: d.time as unknown as string, value: d.value })));

    // Overbought / oversold reference lines
    series.createPriceLine({ price: 70, color: 'rgba(239,68,68,0.55)',  lineWidth: 1, lineStyle: 2, axisLabelVisible: true,  title: 'OB 70' });
    series.createPriceLine({ price: 30, color: 'rgba(34,197,94,0.55)',  lineWidth: 1, lineStyle: 2, axisLabelVisible: true,  title: 'OS 30' });
    series.createPriceLine({ price: 50, color: c.border,               lineWidth: 1, lineStyle: 3, axisLabelVisible: false, title: ''       });

    chart.timeScale().fitContent();

    const observer = new ResizeObserver(() => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    });
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      chart.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, dark, height]);

  return <div ref={containerRef} />;
}
