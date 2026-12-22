"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { price } from "@/components/marketplace/ProductCard";
import { SellerCard } from "./SellerCard";
import { SellerReport, type ReportMeta } from "./SellerReport";
import { useSellerSales } from "./useSellerReports";

const calendar = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const initial = { q: "", from: "", to: "", page: 1 };
const cell = "flex items-baseline justify-between gap-3 border-t border-white/10 py-2.5 text-sm md:table-cell md:border-t-0 md:py-3 md:pr-4";
const label = "text-xs text-[#b4b4be] md:hidden";
const field = "min-h-11 w-full rounded-xl border border-white/10 bg-[#0b0b0d] px-3 text-sm text-white outline-none focus:border-[#ff5258] focus:ring-3 focus:ring-red-400/15";

export function SellerSales({ memberId }: { memberId: string }) {
  const [filters, setFilters] = useState(initial);
  const [search, setSearch] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const query = useSellerSales(memberId, filters);
  const rows = query.data?.data ?? [];
  const meta = query.data?.meta as ReportMeta | undefined;
  const keyword = search.trim();
  const updating = keyword !== filters.q || query.isPlaceholderData;
  const filtered = Boolean(keyword || filters.from || filters.to);

  // Wait for a short typing pause before applying the order search.
  useEffect(() => {
    if (keyword === filters.q) return;
    const timer = window.setTimeout(() => {
      setFilters(current => ({ ...current, q: keyword, page: 1 }));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [keyword, filters.q]);

  function update(changes: Partial<typeof initial>) {
    setFilters(current => ({ ...current, page: 1, ...changes }));
  }

  function reset() {
    setSearch("");
    setFilters(initial);
  }

  const toolbar = (
    <form role="search" className="flex flex-wrap items-end gap-3"
      onSubmit={event => { event.preventDefault(); update({ q: keyword }); }}>
      <div className="flex min-w-36 flex-col gap-1">
        <label htmlFor="sales-from" className="text-xs text-[#b4b4be]">From</label>
        <input id="sales-from" type="date" value={filters.from} max={filters.to || undefined}
          onChange={event => update({ from: event.target.value })} className={field} />
      </div>
      <div className="flex min-w-36 flex-col gap-1">
        <label htmlFor="sales-to" className="text-xs text-[#b4b4be]">To</label>
        <input id="sales-to" type="date" value={filters.to} min={filters.from || undefined}
          onChange={event => update({ to: event.target.value })} className={field} />
      </div>
      <div className="flex min-w-56 grow flex-col gap-1">
        <label htmlFor="sales-search" className="text-xs text-[#b4b4be]">Order search</label>
        <div className="flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-[#0b0b0d] px-3 focus-within:border-[#ff5258] focus-within:ring-3 focus-within:ring-red-400/15">
          <Search size={17} aria-hidden className="shrink-0 text-[#b4b4be]" />
          <input id="sales-search" ref={input} type="search" role="searchbox" maxLength={100} autoComplete="off"
            aria-label="Search by order reference or product" placeholder="Order ID or product"
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#b4b4be]"
            value={search} onChange={event => {
              setSearch(event.target.value);
              if (!event.target.value.trim()) update({ q: "" });
            }}
            onKeyDown={event => {
              if (event.key === "Escape") { setSearch(""); update({ q: "" }); }
            }} />
          {search && <button type="button" aria-label="Clear search"
            onClick={() => { setSearch(""); update({ q: "" }); input.current?.focus(); }}>
            <X size={16} />
          </button>}
        </div>
      </div>
      <Button type="submit" disabled={updating}>Search</Button>
      <Button type="button" variant="secondary" onClick={reset}>Reset</Button>
    </form>
  );

  const empty = meta && meta.total > 0 ? (
    <div className="rounded-2xl border border-white/10 bg-[#0b0b0d] p-6 text-center">
      <p className="font-semibold">No sales on this page</p>
      <Button className="mt-4" variant="secondary" onClick={() => update({ page: 1 })}>First page</Button>
    </div>
  ) : filtered ? (
    <div className="rounded-2xl border border-white/10 bg-[#0b0b0d] p-6 text-center">
      <p className="font-semibold">No sales match these filters</p>
      <p className="mt-1 text-sm text-[#b4b4be]">Try another date range or order reference.</p>
      <Button className="mt-4" variant="secondary" onClick={reset}>Clear filters</Button>
    </div>
  ) : (
    <div className="rounded-2xl border border-white/10 bg-[#0b0b0d] p-6 text-center">
      <p className="font-semibold">No sales yet</p>
      <p className="mt-1 text-sm text-[#b4b4be]">Verified sales appear here once a buyer’s payment completes.</p>
      <Button asChild className="mt-4" variant="secondary"><Link href="/dashboard/seller">Back to overview</Link></Button>
    </div>
  );

  const table = (
    <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <table className="block w-full text-sm md:table">
        <caption className="sr-only">Verified sale lines, newest first</caption>
        <thead className="hidden md:table-header-group">
          <tr className="text-left text-xs text-[#b4b4be]">
            <th scope="col" className="py-3 pr-4 font-medium">Order</th>
            <th scope="col" className="py-3 pr-4 font-medium">Date</th>
            <th scope="col" className="py-3 pr-4 font-medium">Product</th>
            <th scope="col" className="py-3 pr-4 text-right font-medium">Qty</th>
            <th scope="col" className="py-3 pr-4 text-right font-medium">Gross</th>
            <th scope="col" className="py-3 pr-4 text-right font-medium">Commission</th>
            <th scope="col" className="py-3 text-right font-medium">Net</th>
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {rows.map((row, index) => (
            <tr key={row.orderId + "-" + index} className="block md:table-row">
              <td className={cell}>
                <span className={label}>Order</span>
                <span className="font-mono text-xs wrap-anywhere md:text-xs">{row.orderId}</span>
              </td>
              <td className={cell}>
                <span className={label}>Date</span>
                {row.paidAt
                  ? <time dateTime={row.paidAt}>{calendar.format(new Date(row.paidAt))}</time>
                  : <span className="text-[#b4b4be]">—</span>}
              </td>
              <td className={cell}>
                <span className={label}>Product</span>
                <span className="wrap-anywhere">{row.title}</span>
              </td>
              <td className={cell + " md:text-right"}>
                <span className={label}>Qty</span>
                <span className="tabular-nums">{row.quantity}</span>
              </td>
              <td className={cell + " md:text-right"}>
                <span className={label}>Gross</span>
                <span className="tabular-nums">{price(row.gross)}</span>
              </td>
              <td className={cell + " md:text-right"}>
                <span className={label}>Commission</span>
                <span className="tabular-nums text-[#b4b4be]">{price(row.commission)}</span>
              </td>
              <td className={cell + " md:text-right"}>
                <span className={label}>Net</span>
                <strong className="tabular-nums">{price(row.net)}</strong>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <SellerReport pending={query.isPending} error={query.isError} label="sales" meta={meta}
      updating={updating} onRetry={() => query.refetch()} onPage={page => update({ page })}>
      <SellerCard className="flex flex-col gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">Verified sales</h2>
            <p className="mt-1 text-xs text-[#b4b4be]">Completed orders with a paid amount · Asia/Dhaka dates</p>
          </div>
          {meta && <span role="status" className="text-xs text-[#b4b4be]">
            {updating ? "Searching…" : meta.total + (meta.total === 1 ? " line" : " lines")}
          </span>}
        </div>
        {toolbar}
        {rows.length ? table : empty}
      </SellerCard>
    </SellerReport>
  );
}
