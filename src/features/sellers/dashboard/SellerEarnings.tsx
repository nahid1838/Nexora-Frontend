"use client";

import { useState } from "react";
import { Wallet } from "lucide-react";
import { price } from "@/components/marketplace/ProductCard";
import { SellerCard } from "./SellerCard";
import { SellerReport } from "./SellerReport";
import { SalesChart } from "./SalesChart";
import { useSellerEarnings } from "./useSellerReports";

const calendar = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const cell = "flex items-baseline justify-between gap-3 border-t border-white/10 py-2.5 text-sm md:table-cell md:border-t-0 md:py-3 md:pr-4";
const label = "text-xs text-[#b4b4be] md:hidden";

function Stat({ title, value, note, accent = false }: { title: string; value: string; note: string; accent?: boolean }) {
  return (
    <div className={"rounded-2xl p-4 " + (accent ? "border border-red-300/20 bg-[#4b242b]" : "bg-[#0b0b0d]")}>
      <p className={"text-xs " + (accent ? "text-[#ffb1b4]" : "text-[#b4b4be]")}>{title}</p>
      <strong className={"mt-2 block tabular-nums wrap-anywhere " + (accent ? "text-3xl tracking-tight" : "text-2xl")}>{value}</strong>
      <p className="mt-1 text-xs text-[#b4b4be]">{note}</p>
    </div>
  );
}

export function SellerEarnings({ memberId }: { memberId: string }) {
  const [page, setPage] = useState(1);
  const query = useSellerEarnings(memberId, page);
  const summary = query.data?.summary;
  const history = query.data?.history;
  const rows = history?.data ?? [];

  const empty = (
    <div className="rounded-2xl border border-white/10 bg-[#0b0b0d] p-6 text-center">
      <p className="font-semibold">No verified transactions yet</p>
      <p className="mt-1 text-sm text-[#b4b4be]">Each completed, paid order appears here with its fee and share.</p>
    </div>
  );

  const table = (
    <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <table className="block w-full text-sm md:table">
        <caption className="sr-only">Verified transaction history, newest first</caption>
        <thead className="hidden md:table-header-group">
          <tr className="text-left text-xs text-[#b4b4be]">
            <th scope="col" className="py-3 pr-4 font-medium">Date</th>
            <th scope="col" className="py-3 pr-4 font-medium">Reference</th>
            <th scope="col" className="py-3 pr-4 text-right font-medium">Gross</th>
            <th scope="col" className="py-3 pr-4 text-right font-medium">Fee</th>
            <th scope="col" className="py-3 text-right font-medium">Share</th>
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {rows.map(row => (
            <tr key={row.reference} className="block md:table-row">
              <td className={cell}>
                <span className={label}>Date</span>
                {row.date
                  ? <time dateTime={row.date}>{calendar.format(new Date(row.date))}</time>
                  : <span className="text-[#b4b4be]">—</span>}
              </td>
              <td className={cell}>
                <span className={label}>Reference</span>
                <span className="font-mono text-xs wrap-anywhere">{row.reference}</span>
              </td>
              <td className={cell + " md:text-right"}>
                <span className={label}>Gross</span>
                <span className="tabular-nums">{price(row.gross)}</span>
              </td>
              <td className={cell + " md:text-right"}>
                <span className={label}>Fee</span>
                <span className="tabular-nums text-[#b4b4be]">{price(row.fee)}</span>
              </td>
              <td className={cell + " md:text-right"}>
                <span className={label}>Share</span>
                <strong className="tabular-nums">{price(row.share)}</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <SellerReport pending={query.isPending} error={query.isError} label="earnings"
      meta={history?.meta} updating={query.isPlaceholderData}
      onRetry={() => query.refetch()} onPage={setPage}>
      <div className="grid gap-5">
        {summary && (
          <SellerCard className="flex flex-col gap-5">
            <div>
              <h2 className="flex items-center gap-2 font-semibold"><Wallet size={19} /> Seller earnings</h2>
              <p className="mt-1 text-xs text-[#b4b4be]">All time · Asia/Dhaka · BDT</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Stat accent title="Estimated net" value={price(summary.net)} note="Your 90% share of verified sales" />
              <Stat title="Gross sales" value={price(summary.gross)} note="Amount buyers paid" />
              <Stat title="Platform fee · 10%" value={price(summary.commission)} note="Deducted on each verified sale" />
              <Stat title="Available balance" value="Unavailable" note="Withdrawable balance is not tracked." />
            </div>
            <p className="text-xs text-[#b4b4be]">{summary.units.toLocaleString("en-US")} units sold · Verified sales only</p>
          </SellerCard>
        )}
        {summary && <SalesChart monthly={summary.monthly} />}
        <SellerCard className="flex flex-col gap-5">
          <div>
            <h2 className="text-lg font-bold">Transaction history</h2>
            <p className="mt-1 text-xs text-[#b4b4be]">One row per completed, paid order · Newest first</p>
          </div>
          {rows.length ? table : empty}
        </SellerCard>
      </div>
    </SellerReport>
  );
}
