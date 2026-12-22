import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { price } from "@/components/marketplace/ProductCard";
import { SellerCard } from "./SellerCard";
import type { Analytics } from "./useSellerOverview";

const metrics = [
  { key: "gross", label: "Revenue" },
  { key: "net", label: "Earnings" },
  { key: "units", label: "Units sold" },
] as const;
type Metric = typeof metrics[number]["key"];

function monthLabel(month: string, year = false) {
  return new Date(month + "-01T00:00:00Z").toLocaleDateString("en-US", {
    month: "short", year: year ? "numeric" : undefined, timeZone: "Asia/Dhaka",
  });
}

export function SalesChart({ monthly }: { monthly: Analytics["monthly"] }) {
  const [metric, setMetric] = useState<Metric>("gross");
  const [selected, setSelected] = useState(monthly.length - 1);
  const reduced = useReducedMotion();
  const maximum = Math.max(...monthly.map(row => row[metric]), 1);
  const total = monthly.reduce((sum, row) => sum + row[metric], 0);
  const format = (value: number) => metric === "units" ? value.toLocaleString("en-US") + " units" : price(value);
  const current = monthly[selected];

  return (
    <SellerCard className="md:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">Sales performance</h2>
          <p className="mt-1 text-xs text-[#b4b4be]">Last six months · Dhaka time</p>
        </div>
        <div role="group" aria-label="Chart metric" className="flex flex-wrap gap-1 rounded-2xl bg-black/30 p-1">
          {metrics.map(({ key, label }) => (
            <button key={key} aria-pressed={metric === key} onClick={() => setMetric(key)}
              className="min-h-10 cursor-pointer rounded-xl px-3 text-xs font-semibold text-zinc-300 transition-colors hover:text-white aria-pressed:bg-[#d91c22] aria-pressed:text-white">
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="my-5 flex flex-wrap items-center justify-between gap-2 wrap-anywhere" aria-live="polite">
        <strong className="text-2xl">{format(total)}</strong>
        {current && <span className="rounded-xl bg-[#0b0b0d] px-3 py-2 text-sm text-zinc-200">
          {monthLabel(current.month, true)} · <strong className="text-[#ff858a]">{format(current[metric])}</strong>
        </span>}
      </div>
      <div className="relative grid grid-cols-6 gap-1 sm:gap-3" role="group" aria-label="Monthly totals">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 flex h-36 flex-col justify-between">
          {[1, 2, 3, 4].map(line => <span key={line} className="border-t border-dashed border-white/10" />)}
        </div>
        {monthly.map((row, index) => (
          <button key={row.month} aria-pressed={selected === index}
            aria-label={monthLabel(row.month, true) + ", " + format(row[metric])}
            onFocus={() => setSelected(index)} onMouseEnter={() => setSelected(index)} onClick={() => setSelected(index)}
            className="relative min-w-0 cursor-pointer rounded-xl text-xs text-[#b4b4be] focus-visible:outline-2 focus-visible:outline-white aria-pressed:text-white">
            <span className="mx-auto flex h-36 w-2/3 max-w-12 items-end rounded-xl bg-white/5">
              <motion.span className={"w-full rounded-xl " + (selected === index ? "bg-[#ff5258]" : "bg-[#a83641]")}
                initial={reduced ? false : { height: 0 }}
                animate={{ height: (row[metric] / maximum * 100) + "%" }}
                transition={{ duration: reduced ? 0 : .35 }} />
            </span>
            <span className="mt-3 block">{monthLabel(row.month)}</span>
          </button>
        ))}
      </div>
      {!monthly.some(row => row.units) && <p className="mt-4 text-sm text-[#b4b4be]">No verified sales in this period.</p>}
    </SellerCard>
  );
}
