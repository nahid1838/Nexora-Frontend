"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Overview } from "../AdminAnalytics";
import { ChartEmpty } from "./ChartCard";
import { ChartTooltip } from "./ChartTooltip";
import { clamp, formatCount, longMonth, niceScale, shortMonth, smoothLinePath } from "./chartUtils";
import { useChartWidth } from "./useChartWidth";

export function RegistrationChart({ registrations }: Pick<Overview, "registrations">) {
  const max = Math.max(...registrations.map(row => row.count));
  if (!max) return <ChartEmpty>No registrations in the last six months.</ChartEmpty>;

  return (
    <div>
      <p className="text-xs text-muted">Last six months · Dhaka time · Current month to date</p>
      <RegistrationPlot registrations={registrations} max={max} />
    </div>
  );
}

function RegistrationPlot({ registrations, max }: { registrations: Overview["registrations"]; max: number }) {
  const reduced = useReducedMotion();
  const { ref, width } = useChartWidth();
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const active = hovered ?? focused;

  const height = width > 0 && width < 340 ? 220 : 256;
  const left = 42;
  const right = 18;
  const top = 20;
  const bottom = 34;
  const plotWidth = Math.max(width - left - right, 0);
  const plotHeight = height - top - bottom;
  const baseline = top + plotHeight;
  const scale = niceScale(max, 4);
  const count = registrations.length;

  const points = registrations.map((row, index) => ({
    ...row,
    year: row.month.slice(0, 4),
    x: left + (count === 1 ? plotWidth / 2 : (index / (count - 1)) * plotWidth),
    y: baseline - (row.count / scale.max) * plotHeight,
  }));

  const linePath = smoothLinePath(points);
  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`
    : "";
  const slot = count > 0 ? plotWidth / count : plotWidth;
  const activePoint = active !== null ? points[active] : null;
  const tooltipX = activePoint ? clamp(activePoint.x, 74, Math.max(width - 74, 74)) : 0;
  const tooltipBelow = activePoint ? activePoint.y < 86 : false;
  const tooltipY = activePoint ? (tooltipBelow ? activePoint.y + 14 : activePoint.y - 12) : 0;

  return (
    <div ref={ref} className="relative mt-3 w-full" style={{ height }}>
      {width > 0 && (
        <>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="block">
            <defs>
              <linearGradient id="registration-area-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {scale.ticks.map(tick => {
              const y = baseline - (tick / scale.max) * plotHeight;
              return (
                <g key={tick}>
                  <line x1={left} x2={width - right} y1={y} y2={y} stroke="var(--line)" strokeWidth={1}
                    strokeDasharray={tick === 0 ? undefined : "4 6"} />
                  <text x={left - 10} y={y + 4} textAnchor="end" fontSize={11} fill="var(--muted)">{formatCount(tick)}</text>
                </g>
              );
            })}

            {activePoint && (
              <line x1={activePoint.x} x2={activePoint.x} y1={top} y2={baseline} stroke="var(--accent)" strokeWidth={1}
                strokeDasharray="4 5" opacity={0.35} />
            )}

            <motion.path d={areaPath} fill="url(#registration-area-fill)"
              initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : 0.2 }} />

            <motion.path d={linePath} fill="none" stroke="var(--accent)" strokeWidth={2.75} strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }}
              transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }} />

            {points.map((point, index) => (
              <motion.circle key={point.month} cx={point.x} cy={point.y} r={active === index ? 6 : 4.5}
                fill="var(--accent)" stroke="var(--panel)" strokeWidth={2.5}
                className="origin-center [transform-box:fill-box]"
                initial={reduced ? false : { scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : 0.45 + index * 0.05 }} />
            ))}

            {points.map(point => (
              <text key={point.month} x={point.x} y={height - 10} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--muted)">
                {shortMonth(point.month)}
              </text>
            ))}
          </svg>

          <div className="absolute z-10" style={{ left, top, width: plotWidth, height: plotHeight }}>
            {points.map((point, index) => (
              <button key={point.month} type="button"
                className="absolute top-0 h-full cursor-pointer rounded-xl outline-none transition-colors hover:bg-accent/5 motion-reduce:transition-none focus-visible:bg-accent/10"
                style={{ left: clamp(point.x - slot / 2, 0, Math.max(plotWidth - slot, 0)), width: slot }}
                onPointerEnter={() => setHovered(index)}
                onPointerLeave={() => setHovered(current => current === index ? null : current)}
                onFocus={() => setFocused(index)}
                onBlur={() => setFocused(current => current === index ? null : current)}
                onClick={() => setFocused(index)}>
                <time dateTime={point.month} className="sr-only">{shortMonth(point.month)}<span> {point.year}</span></time>
                <strong className="sr-only">{formatCount(point.count)}</strong>
                <span className="sr-only"> registrations</span>
              </button>
            ))}
          </div>

          <ChartTooltip active={activePoint !== null} x={tooltipX} y={tooltipY} below={tooltipBelow}>
            {activePoint && (
              <>
                <span className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.09em] text-muted">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                  {longMonth(activePoint.month)}
                </span>
                <span className="mt-1 flex items-baseline gap-1.5">
                  <strong className="text-lg font-bold tracking-[-0.03em] text-ink">{formatCount(activePoint.count)}</strong>
                  <span className="text-xs text-muted">registrations</span>
                </span>
              </>
            )}
          </ChartTooltip>
        </>
      )}
    </div>
  );
}
