"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Overview } from "../AdminAnalytics";
import { ChartEmpty } from "./ChartCard";
import { CATEGORY_COLORS, formatCount, formatPercent } from "./chartUtils";

export function CategoryChart({ categories, total }: { categories: Overview["categories"]; total: number }) {
  if (!total) return <ChartEmpty>No products yet. Categories will appear after the first submission.</ChartEmpty>;

  // Keep the ring readable without losing any products from the total.
  const groups = categories.slice(0, 5);
  const rest = categories.slice(5);
  if (rest.length) groups.push({ name: "Other categories", count: rest.reduce((sum, row) => sum + row.count, 0) });

  return <CategoryDonut groups={groups} total={total} />;
}

function CategoryDonut({ groups, total }: { groups: Overview["categories"]; total: number }) {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const active = hovered ?? focused;

  const gap = groups.length > 1 ? 2.2 : 0;
  const percentages = groups.map(group => group.count / total * 100);
  const segments = groups.map((group, index) => {
    const percent = percentages[index] ?? 0;
    const start = percentages.slice(0, index).reduce((sum, value) => sum + value, 0);
    return {
      ...group,
      index,
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length] ?? "#8f96b3",
      percent,
      arc: Math.max(percent - gap, Math.min(percent, 0.7)),
      offset: start + gap / 2,
    };
  });
  const activeSegment = active !== null ? segments[active] : null;

  return (
    <div className="flex flex-col items-center gap-5 @md:flex-row @md:items-center">
      <div className="relative size-40 shrink-0 @sm:size-44">
        <svg viewBox="0 0 200 200" aria-hidden="true" className="size-full">
          <g transform="rotate(-90 100 100)">
            <circle cx="100" cy="100" r="78" fill="none" stroke="var(--canvas)" strokeWidth="24" />
            {segments.map(segment => {
              if (segment.count <= 0) return null;
              const isActive = active === segment.index;
              const dimmed = active !== null && !isActive;
              return (
                <motion.circle key={segment.index} cx="100" cy="100" r="78" fill="none" pathLength={100}
                  stroke={segment.color} strokeWidth={isActive ? 31 : 24} strokeDashoffset={-segment.offset}
                  className="cursor-pointer transition-[stroke-width] duration-200 motion-reduce:transition-none"
                  initial={reduced ? false : { strokeDasharray: "0 100", opacity: 0 }}
                  animate={{ strokeDasharray: `${segment.arc} ${100 - segment.arc}`, opacity: dimmed ? 0.32 : 1 }}
                  transition={{
                    strokeDasharray: { duration: reduced ? 0 : 0.65, delay: reduced ? 0 : 0.08 * segment.index, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: reduced ? 0 : 0.2 },
                  }}
                  onPointerEnter={() => setHovered(segment.index)}
                  onPointerLeave={() => setHovered(current => current === segment.index ? null : current)} />
              );
            })}
          </g>
        </svg>

        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <AnimatePresence initial={false}>
            <motion.div key={activeSegment ? "active-" + activeSegment.index : "total"}
              className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"
              initial={reduced ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              transition={{ duration: reduced ? 0 : 0.14 }}>
              {activeSegment ? (
                <>
                  <p className="line-clamp-2 text-[0.62rem] font-semibold uppercase leading-tight tracking-[0.08em] text-muted">
                    {activeSegment.name}
                  </p>
                  <p className="mt-1 text-lg font-bold tabular-nums tracking-[-0.03em] text-ink wrap-anywhere">{formatCount(activeSegment.count)}</p>
                  <p className="text-[0.68rem] font-medium text-muted">{formatPercent(activeSegment.percent)}</p>
                </>
              ) : (
                <>
                  <p className="text-xl font-bold tabular-nums tracking-[-0.04em] text-ink wrap-anywhere @sm:text-2xl">{formatCount(total)}</p>
                  <p className="mt-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-muted">Products</p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p className="sr-only">{formatCount(total)} products in total across {groups.length} groups.</p>
        <ul className="grid w-full min-w-0 gap-1">
          {segments.map(segment => {
            const isActive = active === segment.index;
            return (
              <li key={segment.index}>
                <button type="button"
                  className={"flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-[0.82rem] outline-none transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-accent/50 " + (isActive ? "bg-canvas" : "hover:bg-canvas/70")}
                  onMouseEnter={() => setHovered(segment.index)}
                  onMouseLeave={() => setHovered(current => current === segment.index ? null : current)}
                  onFocus={() => setFocused(segment.index)}
                  onBlur={() => setFocused(current => current === segment.index ? null : current)}
                  onClick={() => setFocused(segment.index)}>
                  <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: segment.color }} />
                  <span className="min-w-0 flex-1 wrap-anywhere font-medium text-ink">{segment.name}</span>
                  <strong className="shrink-0 text-[0.82rem] font-bold tabular-nums text-ink">{formatCount(segment.count)}</strong>
                  <span className="w-11 shrink-0 text-right text-xs tabular-nums text-muted">{formatPercent(segment.percent)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
