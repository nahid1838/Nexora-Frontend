"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { price } from "@/components/marketplace/ProductCard";
import { cn } from "@/lib/utils";
import { AdminIcon } from "../AdminIcon";
import {
  bodyCell, clearButton, compactControl, countPill, directoryHeading, directoryPanel, directoryTitle,
  emptyState, emptyTile, emptyTitle, filterSelect, headCell, listRow, pageButton, paginationBar,
  positiveTone, searchBox, searchField, selectActive, selectIdle, softButton, statusBadge, statusTone,
  viewButton, viewChevron,
} from "../ui";
import { PaymentDialog } from "./PaymentDialog";
import { listPayments, paymentStatuses } from "./paymentsApi";

const defaults = { q: "", status: "", page: 1 };

const toolbar = "mb-[1.4rem] grid grid-cols-[minmax(12rem,1fr)_auto_auto] gap-3 @max-[760px]:grid-cols-[minmax(0,1fr)_auto] @max-[760px]:gap-2 @max-[420px]:grid-cols-2";
const resetButton = cn(softButton, compactControl, "@max-[420px]:col-span-full");
const statusLabel = cn(statusBadge, positiveTone);
const table = "w-full table-fixed border-separate border-spacing-0 text-left @max-[760px]:block";

export function AdminPayments({ memberId }: { memberId: string }) {
  const [filters, setFilters] = useState(defaults);
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState("");
  const query = useQuery({
    queryKey: ["admin", "payments", memberId, filters],
    queryFn: ({ signal }) => listPayments(memberId, filters, signal),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === memberId ? previous : undefined,
    retry: false,
    gcTime: 0,
  });
  const result = query.data;
  const { page } = filters;
  const keyword = search.trim();
  const updating = keyword !== filters.q || query.isPlaceholderData;

  // Wait for a short typing pause. A new keystroke cancels the previous timer.
  useEffect(() => {
    if (keyword === filters.q) return;
    const timer = window.setTimeout(() => {
      setFilters(current => ({ ...current, q: keyword, page: 1 }));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [keyword, filters.q]);

  function update(changes: Partial<typeof filters>) {
    setFilters({ ...filters, page: 1, ...changes });
  }

  function reset() {
    setSearch("");
    update(defaults);
  }

  function clearSearch() {
    setSearch("");
    update({ q: "" });
    searchInput.current?.focus();
  }

  return (
    <section className={cn(directoryPanel, "@container")} aria-labelledby="payments-title">
      <div className={directoryHeading}>
        <h2 id="payments-title" className={directoryTitle}>Payments</h2>
        {result && !query.isError && <span role="status" className={countPill}>{updating ? "Searching…" :
          result.meta.total + (result.meta.total === 1 ? " payment" : " payments")}</span>}
      </div>
      <form role="search" className={toolbar} onSubmit={event => {
        event.preventDefault();
        update({ q: keyword });
      }}>
        <div className={searchBox}>
          <label htmlFor="payment-search" className="cursor-text text-muted group-focus-within:text-accent"><AdminIcon name="search" /></label>
          <input id="payment-search" ref={searchInput} type="search" aria-label="Search by transaction ID"
            placeholder="Transaction ID" autoComplete="off" spellCheck={false}
            onKeyDown={event => {
              if (event.key === "Escape" && !event.nativeEvent.isComposing) clearSearch();
            }}
            maxLength={100} value={search} onChange={event => {
              setSearch(event.target.value);
              if (!event.target.value.trim()) update({ q: "" });
            }} className={searchField} />
          {search && <button type="button" aria-label="Clear search" onClick={clearSearch} className={clearButton}>
            <AdminIcon name="close" />
          </button>}
        </div>
        <select aria-label="Filter by payment status" value={filters.status} onChange={e => update({ status: e.target.value, q: keyword })}
          className={cn(filterSelect, filters.status ? selectActive : selectIdle, "@max-[420px]:col-span-full")}>
          <option value="">All statuses</option>
          {paymentStatuses.map(status => <option key={status} value={status}>{status}</option>)}
        </select>
        <button type="button" onClick={reset} className={resetButton}>Reset</button>
      </form>
      {query.isPending ? <p className={emptyState} role="status">Loading payments…</p>
        : query.isError ? (
          <div className={emptyState} role="alert">
            <span className="text-red">Couldn’t load payments.</span>
            <button type="button" onClick={() => query.refetch()} className={softButton}>Try again</button>
          </div>
        ) : result && !result.data.length ? (
          <div className={emptyState} role="status">
            <span className={emptyTile}><AdminIcon name="wallet" /></span>
            {page > 1 ? (
              <>
                <h3 className={emptyTitle}>No more payments</h3>
                <button type="button" onClick={() => update({ page: 1 })} className={softButton}>First page</button>
              </>
            ) : (
              <>
                <h3 className={emptyTitle}>No matching payments</h3>
                <button type="button" onClick={reset} className={softButton}>Clear filters</button>
              </>
            )}
          </div>
        ) : result && (
          <>
            <table className={table} aria-busy={updating}>
              <caption className="sr-only">Marketplace payments, newest first</caption>
              <thead className="@max-[760px]:sr-only">
                <tr>
                  <th style={{ width: "29%" }} className={headCell}>Transaction</th>
                  <th style={{ width: "19%" }} className={headCell}>Order</th>
                  <th style={{ width: "9%" }} className={headCell}>Gateway</th>
                  <th style={{ width: "11%" }} className={headCell}>Status</th>
                  <th style={{ width: "13%" }} className={headCell}>Validation</th>
                  <th style={{ width: "9%" }} className={headCell}>Total</th>
                  <th className={headCell}>Details</th>
                </tr>
              </thead>
              <tbody className={cn("transition-opacity duration-150 motion-reduce:transition-none @max-[760px]:block", updating && "opacity-[0.68]")}>
                {result.data.map(payment => (
                  <tr key={payment.orderId} className={listRow}>
                    <td className={cn(bodyCell, "wrap-anywhere @max-[760px]:w-full")}>{payment.tranId}</td>
                    <td className={cn(bodyCell, "wrap-anywhere")}>{payment.orderId}</td>
                    <td className={cn(bodyCell, "wrap-anywhere")}>{payment.gateway}</td>
                    <td className={cn(bodyCell, "wrap-anywhere @max-[420px]:basis-full")}>
                      <span className={statusLabel} style={statusTone(payment.status)}>
                        <span aria-hidden="true" className="size-[0.48rem] shrink-0 rounded-full bg-current" />{payment.status}
                      </span>
                    </td>
                    <td className={cn(bodyCell, "wrap-anywhere")}>{payment.validationStatus ?? "—"}</td>
                    <td className={bodyCell}>{price(payment.total)}</td>
                    <td className={cn(bodyCell, "w-[6.3rem] text-right @max-[760px]:ml-auto @max-[760px]:w-auto @max-[420px]:ml-0 @max-[420px]:w-full")}>
                      <button type="button" disabled={updating} aria-label={"View payment " + payment.tranId}
                        onClick={() => setSelected(payment.orderId)} className={viewButton}>
                        View <span className={viewChevron}><AdminIcon name="chevron" /></span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <nav className={paginationBar} aria-label="Payment pages">
              <button type="button" disabled={updating || page === 1} onClick={() => update({ page: page - 1 })} className={pageButton}>Previous</button>
              <span>Page {result.meta.page} of {result.meta.totalPages}</span>
              <button type="button" disabled={updating || page >= result.meta.totalPages} onClick={() => update({ page: page + 1 })} className={pageButton}>Next</button>
            </nav>
          </>
        )}
      {selected && <PaymentDialog memberId={memberId} orderId={selected} close={() => setSelected("")} />}
    </section>
  );
}
