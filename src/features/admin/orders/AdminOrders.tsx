"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { price } from "@/components/marketplace/ProductCard";
import { AdminIcon } from "../AdminIcon";
import { joined } from "../users/UserIdentity";
import { OrderDialog } from "./OrderDialog";
import { listOrders, orderStatuses, searchableOrderTerm } from "./ordersApi";
import styles from "../users/users.module.css";

const defaults = { q: "", status: "", page: 1 };

// Failed and cancelled read as red; everything outside the settled states reads as muted.
function tone(status: string) {
  if (status === "Failed" || status === "Cancelled") return { color: "var(--red)" };
  if (status === "Completed" || status === "Paid") return undefined;
  return { color: "var(--muted)" };
}

export function AdminOrders({ memberId }: { memberId: string }) {
  const [filters, setFilters] = useState(defaults);
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState("");
  const query = useQuery({
    queryKey: ["admin", "orders", memberId, filters],
    queryFn: ({ signal }) => listOrders(memberId, filters, signal),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === memberId ? previous : undefined,
    retry: false,
    gcTime: 0,
  });
  const result = query.data;
  const { page } = filters;
  const keyword = search.trim();
  // The server only accepts a full order ID or an email, so hold the request until it is one.
  const ready = !keyword || searchableOrderTerm(keyword);
  const updating = (ready && keyword !== filters.q) || query.isPlaceholderData;

  // Wait for a short typing pause. A new keystroke cancels the previous timer.
  useEffect(() => {
    if (!ready || keyword === filters.q) return;
    const timer = window.setTimeout(() => {
      setFilters(current => ({ ...current, q: keyword, page: 1 }));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [keyword, ready, filters.q]);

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
    <section className={styles.directory} aria-labelledby="orders-title">
      <div className={styles.heading}>
        <h2 id="orders-title">Orders</h2>
        {result && !query.isError && <span role="status">{updating ? "Searching…" :
          result.meta.total + (result.meta.total === 1 ? " order" : " orders")}</span>}
      </div>
      <form role="search" className={styles.toolbar} onSubmit={event => {
        event.preventDefault();
        if (ready) update({ q: keyword });
      }}>
        <div className={styles.search}>
          <label htmlFor="order-search"><AdminIcon name="search" /></label>
          <input id="order-search" ref={searchInput} type="search" aria-label="Search by order ID or buyer email"
            placeholder="Order ID or buyer email" autoComplete="off" spellCheck={false}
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
        <select aria-label="Filter by status" value={filters.status}
          onChange={e => update({ status: e.target.value, q: ready ? keyword : filters.q })}>
          <option value="">All statuses</option>
          {orderStatuses.map(status => <option key={status} value={status}>{status}</option>)}
        </select>
        <button type="button" onClick={reset}>Reset</button>
      </form>
      {keyword && !ready && <p className={styles.hint} role="status">Enter a full order ID or a buyer email.</p>}
      {query.isPending ? <p className={styles.message} role="status">Loading orders…</p>
        : query.isError ? <div className={styles.message} role="alert">Couldn’t load orders.
          <button onClick={() => query.refetch()}>Try again</button></div>
        : result && !result.data.length ? (
          <div className={styles.message} role="status">
            {page > 1 ? <>No more orders. <button onClick={() => update({ page: 1 })}>First page</button></>
              : <>No matching orders. <button onClick={reset}>Clear filters</button></>}
          </div>
        ) : result && (
          <>
            <table className={styles.table} aria-busy={updating}>
              <caption className="sr-only">Marketplace orders, newest first</caption>
              <thead>
                <tr>
                  <th style={{ width: "24%" }}>Order</th>
                  <th style={{ width: "21%" }}>Buyer</th>
                  <th style={{ width: "12.5%" }}>Status</th>
                  <th style={{ width: "12.5%" }}>Payment</th>
                  <th style={{ width: "9%" }}>Total</th>
                  <th style={{ width: "11%" }}>Placed</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map(order => (
                  <tr key={order.id}>
                    <td style={{ overflowWrap: "anywhere" }}><code>{order.id}</code></td>
                    <td style={{ overflowWrap: "anywhere" }}>{order.buyerEmail}</td>
                    <td style={{ overflowWrap: "anywhere" }}><span className={styles.status} style={tone(order.status)}>{order.status}</span></td>
                    <td style={{ overflowWrap: "anywhere" }}><span className={styles.status} style={tone(order.paymentStatus)}>{order.paymentStatus}</span></td>
                    <td>{price(order.total)}</td>
                    <td><span className={styles.mobileLabel}>Placed </span><time dateTime={order.createdAt}>{joined(order.createdAt)}</time></td>
                    <td>
                      <button disabled={updating} aria-label={"View order " + order.id} onClick={() => setSelected(order.id)}>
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
      {selected && <OrderDialog memberId={memberId} orderId={selected} close={() => setSelected("")} />}
    </section>
  );
}
