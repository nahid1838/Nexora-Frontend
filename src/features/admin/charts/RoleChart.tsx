"use client";

import { motion, useReducedMotion } from "motion/react";
import type { Overview } from "../AdminAnalytics";
import { formatCount, formatPercent, ROLE_COLORS } from "./chartUtils";

export function RoleChart({ roles, totalUsers }: { roles: Overview["roles"]; totalUsers: number }) {
  const reduced = useReducedMotion();
  const rows = Object.entries(roles).map(([role, count], index) => ({
    role,
    count,
    color: ROLE_COLORS[index % ROLE_COLORS.length] ?? "#8f96b3",
    width: totalUsers ? count / totalUsers * 100 : 0,
  }));

  return (
    <div className="flex flex-1 flex-col">
      <dl className="grid flex-1 content-between gap-3">
        {rows.map((row, index) => (
          <div key={row.role} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-3 rounded-2xl border border-line/70 bg-canvas/45 p-3.5 transition-colors duration-200 hover:border-line motion-reduce:transition-none">
            <dt className="flex min-w-0 items-center gap-2 text-sm font-semibold text-ink">
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: row.color }} />
              <span className="truncate">{row.role}s</span>
            </dt>
            <dd className="flex shrink-0 items-baseline gap-2 tabular-nums">
              <strong className="text-lg font-bold leading-none tracking-[-0.03em] text-ink">{formatCount(row.count)}</strong>
              <span className="text-xs font-medium text-muted">{formatPercent(row.width)}</span>
            </dd>
            <dd aria-hidden="true" className="col-span-2 h-2 overflow-hidden rounded-full bg-panel">
              <motion.span className="block h-full rounded-full"
                style={{ background: row.color }}
                initial={reduced ? false : { width: 0 }}
                animate={{ width: row.width + "%" }}
                transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : 0.12 + index * 0.1, ease: [0.22, 1, 0.36, 1] }} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="sr-only">{formatCount(totalUsers)} total registered users.</p>
    </div>
  );
}
