"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

// Visual-only tooltip; the focusable chart controls carry the accessible text.
export function ChartTooltip({ active, x, y, below = false, children }: {
  active: boolean;
  x: number;
  y: number;
  below?: boolean;
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {active && (
        <motion.div key="chart-tooltip" aria-hidden="true"
          className="pointer-events-none absolute z-20 min-w-28 rounded-xl border border-line bg-panel/95 px-3 py-2 text-left shadow-[var(--shadow-lg)] backdrop-blur-md"
          style={{ left: x, top: y, translate: below ? "-50% 0" : "-50% -100%" }}
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: below ? -4 : 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: below ? -4 : 4 }}
          transition={{ duration: reduced ? 0 : 0.15, ease: "easeOut" }}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
