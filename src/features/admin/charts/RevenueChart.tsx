"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { price } from "@/components/marketplace/ProductCard";
import type { Overview } from "../AdminAnalytics";
import { ChartEmpty } from "./ChartCard";
import { ChartTooltip } from "./ChartTooltip";
import { clamp, compactPrice, longMonth, niceScale, shortMonth } from "./chartUtils";
import { useChartWidth } from "./useChartWidth";

// Bars show verified gross per month; the units read as sales volume.
export function RevenueChart({ sales }: Pick<Overview, "sales">) {
  const max = Math.max(...sales.map(row => row.gross));
  if (!max) return <ChartEmpty>No verified sales in the last six months.</ChartEmpty>;

  return (
    <div>
      <p className="text-xs text-muted">Last six months · Dhaka time · Completed and paid orders</p>
      <RevenuePlot sales={sales} max={max} />
    </div>
  );
}

function RevenuePlot({ sales, max }: { sales: Overview["sales"]; max: number }) {
  const reduced = useReducedMotion();
  const { ref, width } = useChartWidth();
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const active = hovered ?? focused;

  const height = width > 0 && width < 420 ? 236 : 272;
  const left = 54;
  const right = 12;
  const top = 26;
  const bottom = 34;
  const plotWidth = Math.max(width - left - right, 0);
  const plotHeight = height - top - bottom;
  const baseline = top + plotHeight;
  const scale = niceScale(max, 4);
  const count = sales.length;
  const slot = count > 0 ? plotWidth / count : plotWidth;
  const barWidth = Math.min(46, Math.max(14, slot * 0.5));
  const showValues = slot >= 62;

  const bars = sales.map((row, index) => {
    const barHeight = row.gross / scale.max * plotHeight;
    const center = left + slot * index + slot / 2;
    return {
      ...row,
      index,
      barHeight,
      x: center - barWidth / 2,
      y: baseline - barHeight,
      center,
      current: index === count - 1,
    };
  });
  const activeBar = active !== null ? bars[active] : null;
  const tooltipX = activeBar ? clamp(activeBar.center, 78, Math.max(width - 78, 78)) : 0;
  const tooltipBelow = activeBar ? activeBar.y < 86 : false;
  const tooltipY = activeBar ? (tooltipBelow ? activeBar.y + 16 : activeBar.y - 10) : 0;

  return (
    <div className="mt-3">
      <div ref={ref} className="relative w-full" style={{ height }}>
        {width > 0 && (
          <>
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="block">
              <defs>
                <linearGradient id="revenue-bar-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="1" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.55" />
                </linearGradient>
                <pattern id="revenue-bar-stripes" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
                  <rect width="4" height="6" fill="var(--accent)" />
                  <rect x="4" width="2" height="6" fill="var(--panel)" />
                </pattern>
              </defs>

              {scale.ticks.map(tick => {
                const y = baseline - tick / scale.max * plotHeight;
                return (
                  <g key={tick}>
                    <line x1={left} x2={width - right} y1={y} y2={y} stroke="var(--line)" strokeWidth={1}
                      strokeDasharray={tick === 0 ? undefined : "4 6"} />
                    <text x={left - 8} y={y + 4} textAnchor="end" fontSize={10.5} fill="var(--muted)">{compactPrice(tick)}</text>
                  </g>
                );
              })}

              {activeBar && (
                <rect x={left + slot * activeBar.index} y={top} width={slot} height={plotHeight} rx={12}
                  fill="var(--accent)" opacity={0.06} />
              )}

              {bars.map(bar => {
                const dimmed = active !== null && active !== bar.index;
                return (
                  <motion.rect key={bar.month} x={bar.x} y={bar.y} width={barWidth} height={Math.max(bar.barHeight, 0)}
                    rx={Math.min(9, barWidth / 2)} fill={bar.current ? "url(#revenue-bar-stripes)" : "url(#revenue-bar-fill)"}
                    className="origin-bottom [transform-box:fill-box]"
                    initial={reduced ? false : { scaleY: 0, opacity: 0 }}
                    animate={{ scaleY: 1, opacity: dimmed ? 0.4 : 1 }}
                    transition={{
                      scaleY: { duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.1 + bar.index * 0.07, ease: [0.22, 1, 0.36, 1] },
                      opacity: { duration: reduced ? 0 : 0.18 },
                    }} />
                );
              })}

              {showValues && bars.map(bar => (
                <text key={bar.month} x={bar.center} y={Math.max(bar.y - 8, 12)} textAnchor="middle" fontSize={10.5} fontWeight={600}
                  fill={active === bar.index ? "var(--accent)" : "var(--muted)"}>
                  {bar.gross > 0 ? compactPrice(bar.gross) : ""}
                </text>
              ))}

              {bars.map(bar => (
                <text key={bar.month} x={bar.center} y={height - 10} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--muted)">
                  {shortMonth(bar.month)}
                </text>
              ))}
            </svg>

            <div className="absolute z-10" style={{ left, top, width: plotWidth, height: plotHeight }}>
              {bars.map(bar => (
                <button key={bar.month} type="button"
                  className="absolute top-0 h-full cursor-pointer rounded-xl outline-none transition-colors hover:bg-accent/5 motion-reduce:transition-none focus-visible:bg-accent/10"
                  style={{ left: slot * bar.index, width: slot }}
                  onPointerEnter={() => setHovered(bar.index)}
                  onPointerLeave={() => setHovered(current => current === bar.index ? null : current)}
                  onFocus={() => setFocused(bar.index)}
                  onBlur={() => setFocused(current => current === bar.index ? null : current)}
                  onClick={() => setFocused(bar.index)}>
                  <time dateTime={bar.month} className="sr-only">{shortMonth(bar.month)}<span> {bar.month.slice(0, 4)}</span></time>
                  <strong className="sr-only">{price(bar.gross)} · {bar.units} units</strong>
                </button>
              ))}
            </div>

            <ChartTooltip active={activeBar !== null} x={tooltipX} y={tooltipY} below={tooltipBelow}>
              {activeBar && (
                <>
                  <span className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.09em] text-muted">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                    {longMonth(activeBar.month)}
                  </span>
                  <strong className="mt-1 block text-base font-bold tracking-[-0.03em] text-ink">{price(activeBar.gross)}</strong>
                  <span className="mt-0.5 block text-xs text-muted">
                    {activeBar.units} units{activeBar.current ? " · Month to date" : ""}
                  </span>
                </>
              )}
            </ChartTooltip>
          </>
        )}
      </div>

      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.7rem] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-4 rounded-sm bg-[linear-gradient(to_bottom,var(--accent),color-mix(in_srgb,var(--accent)_55%,transparent))]" />
          Verified revenue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-4 rounded-sm bg-[repeating-linear-gradient(45deg,var(--accent)_0_2.5px,var(--panel)_2.5px_4px)]" />
          Current month to date
        </span>
      </p>
    </div>
  );
}
