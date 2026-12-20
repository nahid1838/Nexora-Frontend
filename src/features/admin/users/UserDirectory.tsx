"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminIcon } from "../AdminIcon";
import { UserIdentity, joined } from "./UserIdentity";
import { UserDialog } from "./UserDialog";
import { listUsers, roles } from "./usersApi";
import styles from "./users.module.css";

const defaults = { q: "", role: "", status: "", page: 1 };

export function UserDirectory({ memberId }: { memberId: string }) {
  const [filters, setFilters] = useState(defaults);
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState("");
  const [notice, setNotice] = useState("");
  const query = useQuery({
    queryKey: ["admin", "users", memberId, filters],
    queryFn: ({ signal }) => listUsers(memberId, filters, signal),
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
    setNotice("");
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
    <section className={styles.directory} aria-labelledby="directory-title">
      <div className={styles.heading}>
        <h2 id="directory-title">User directory</h2>
        {result && !query.isError && <span role="status">{updating ? "Searching…" :
          result.meta.total + (result.meta.total === 1 ? " account" : " accounts")}</span>}
      </div>
      <form role="search" className={styles.toolbar} onSubmit={event => {
        event.preventDefault();
        update({ q: keyword });
      }}>
        <div className={styles.search}>
          <label htmlFor="user-search"><AdminIcon name="search" /></label>
          <input id="user-search" ref={searchInput} type="search" aria-label="Search by name or email" placeholder="Search name or email"
            autoComplete="off" spellCheck={false} onKeyDown={event => {
              if (event.key === "Escape" && !event.nativeEvent.isComposing) clearSearch();
            }}
            maxLength={100} value={search} onChange={event => {
              setNotice("");
              setSearch(event.target.value);
              if (!event.target.value.trim()) update({ q: "" });
            }} />
          {search && <button type="button" aria-label="Clear search" onClick={clearSearch}>
            <AdminIcon name="close" />
          </button>}
        </div>
        <select aria-label="Filter by role" value={filters.role} onChange={e => update({ role: e.target.value, q: search.trim() })}>
          <option value="">All roles</option>
          {roles.map(role => <option key={role} value={role}>{role}</option>)}
        </select>
        <select aria-label="Filter by status" value={filters.status} onChange={e => update({ status: e.target.value, q: search.trim() })}>
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Blocked">Blocked</option>
        </select>
        <button type="button" onClick={reset}>Reset</button>
      </form>
      {notice && <p className={styles.notice} role="status">{notice}</p>}
      {query.isPending ? <p className={styles.message} role="status">Loading accounts…</p>
        : query.isError ? <div className={styles.message} role="alert">Couldn’t load users.
          <button onClick={() => query.refetch()}>Try again</button></div>
        : result && !result.data.length ? (
          <div className={styles.message} role="status">
            {page > 1 ? <>No more accounts. <button onClick={() => update({ page: 1 })}>First page</button></>
              : <>No matching accounts. <button onClick={reset}>Clear filters</button></>}
          </div>
        ) : result && (
          <>
            <table className={styles.table} aria-busy={updating}>
              <caption className="sr-only">Registered users, newest first</caption>
              <thead><tr><th>Account</th><th>Role</th><th>Status</th><th>Joined</th><th>Details</th></tr></thead>
              <tbody>
                {result.data.map(user => (
                  <tr key={user.id}>
                    <td><UserIdentity user={user} self={user.id === memberId} /></td>
                    <td><span className={styles.role} data-role={user.role}>{user.role}</span></td>
                    <td><span className={styles.status} data-status={user.status}>{user.status}</span></td>
                    <td><span className={styles.mobileLabel}>Joined </span>{joined(user.createdAt)}</td>
                    <td>
                      <button disabled={updating} aria-label={"View " + user.email} onClick={() => { setNotice(""); setSelected(user.id); }}>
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
      {selected && <UserDialog memberId={memberId} userId={selected} close={() => setSelected("")}
        onSaved={message => { setSelected(""); setNotice(message); }} />}
    </section>
  );
}
