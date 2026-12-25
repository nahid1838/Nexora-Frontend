"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { price } from "@/components/marketplace/ProductCard";
import { AdminIcon } from "../AdminIcon";
import { PaymentDialog } from "./PaymentDialog";
import { listPayments, paymentStatuses } from "./paymentsApi";
import styles from "../users/users.module.css";

const defaults = { q: "", status: "", page: 1 };

// Failed and cancelled read as red; pending and review read as muted.
function tone(status: string) {
  if (status === "Failed" || status === "Cancelled") return { color: "var(--red)" };
  if (status === "Paid") return undefined;
  return { color: "var(--muted)" };
}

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
    <section className={styles.directory} aria-labelledby="payments-title">
      <div className={styles.heading}>
        <h2 id="payments-title">Payments</h2>
        {result && !query.isError && <span role="status">{updating ? "Searching…" :
          result.meta.total + (result.meta.total === 1 ? " payment" : " payments")}</span>}
      </div>
      <form role="search" className={styles.toolbar} onSubmit={event => {
        event.preventDefault();
        update({ q: keyword });
      }}>
        <div className={styles.search}>
          <label htmlFor="payment-search"><AdminIcon name="search" /></label>
          <input id="payment-search" ref={searchInput} type="search" aria-label="Search by transaction ID"
            placeholder="Transaction ID" autoComplete="off" spellCheck={false}
            onKeyDown={event => {
              if (event.key === "Escape" && !event.nativeEvent.isComposing) clearSearch();
            }}
            maxLength={100} value={search} onChange={event => {
              setSearch(event.target.value);
              if (!event.target.value.trim()) update({ q: "" });
            }} />
          {search && <button type="button" aria-label="Clear search" onClick={clearSearch}>
            <AdminIcon name="close" />
          </button>}
        </div>
        <select aria-label="Filter by payment status" value={filters.status} onChange={e => update({ status: e.target.value, q: keyword })}>
          <option value="">All statuses</option>
          {paymentStatuses.map(status => <option key={status} value={status}>{status}</option>)}
        </select>
        <button type="button" onClick={reset}>Reset</button>
      </form>
      {query.isPending ? <p className={styles.message} role="status">Loading payments…</p>
        : query.isError ? <div className={styles.message} role="alert">Couldn’t load payments.
          <button onClick={() => query.refetch()}>Try again</button></div>
        : result && !result.data.length ? (
          <div className={styles.message} role="status">
            {page > 1 ? <>No more payments. <button onClick={() => update({ page: 1 })}>First page</button></>
              : <>No matching payments. <button onClick={reset}>Clear filters</button></>}
          </div>
        ) : result && (
          <>
            <table className={styles.table} aria-busy={updating}>
              <caption className="sr-only">Marketplace payments, newest first</caption>
              <thead>
                <tr>
                  <th style={{ width: "29%" }}>Transaction</th>
                  <th style={{ width: "19%" }}>Order</th>
                  <th style={{ width: "9%" }}>Gateway</th>
                  <th style={{ width: "11%" }}>Status</th>
                  <th style={{ width: "13%" }}>Validation</th>
                  <th style={{ width: "9%" }}>Total</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map(payment => (
                  <tr key={payment.orderId}>
                    <td style={{ overflowWrap: "anywhere" }}>{payment.tranId}</td>
                    <td style={{ overflowWrap: "anywhere" }}>{payment.orderId}</td>
                    <td style={{ overflowWrap: "anywhere" }}>{payment.gateway}</td>
                    <td style={{ overflowWrap: "anywhere" }}><span className={styles.status} style={tone(payment.status)}>{payment.status}</span></td>
                    <td style={{ overflowWrap: "anywhere" }}>{payment.validationStatus ?? "—"}</td>
                    <td>{price(payment.total)}</td>
                    <td>
                      <button disabled={updating} aria-label={"View payment " + payment.tranId}
                        onClick={() => setSelected(payment.orderId)}>
                        View <AdminIcon name="chevron" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={styles.pagination}>
              <button disabled={updating || page === 1} onClick={() => update({ page: page - 1 })}>Previous</button>
              <span>Page {result.meta.page} of {result.meta.totalPages}</span>
              <button disabled={updating || page >= result.meta.totalPages} onClick={() => update({ page: page + 1 })}>Next</button>
            </div>
          </>
        )}
      {selected && <PaymentDialog memberId={memberId} orderId={selected} close={() => setSelected("")} />}
    </section>
  );
}
