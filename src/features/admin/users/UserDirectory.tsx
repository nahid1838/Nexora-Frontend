"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { AdminIcon } from "../AdminIcon";
import {
  bodyCell, clearButton, compactControl, countPill, directoryHeading, directoryPanel, directoryTitle,
  emptyState, emptyTile, emptyTitle, filterSelect, headCell, listRow, noticeBox, pageButton,
  paginationBar, positiveTone, roleTone, searchBox, searchField, selectActive, selectIdle, softButton,
  statusBadge, viewButton, viewChevron,
} from "../ui";
import { UserDialog } from "./UserDialog";
import { UserIdentity, joined } from "./UserIdentity";
import { listUsers, roles } from "./usersApi";

const defaults = { q: "", role: "", status: "", page: 1 };

const toolbar = "mb-[1.4rem] grid grid-cols-[minmax(12rem,1fr)_auto_auto_auto] gap-3 @max-[760px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] @max-[760px]:gap-2 @max-[420px]:grid-cols-2";
const selectBase = filterSelect;
const resetButton = cn(softButton, compactControl, "@max-[420px]:col-span-full");
const userHeadCell = cn(headCell, "first:w-[38%]");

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
    <section className={cn(directoryPanel, "@container")} aria-labelledby="directory-title">
      <div className={directoryHeading}>
        <h2 id="directory-title" className={directoryTitle}>User directory</h2>
        {result && !query.isError && <span role="status" className={countPill}>{updating ? "Searching…" :
          result.meta.total + (result.meta.total === 1 ? " account" : " accounts")}</span>}
      </div>
      <form role="search" className={toolbar} onSubmit={event => {
        event.preventDefault();
        update({ q: keyword });
      }}>
        <div className={searchBox}>
          <label htmlFor="user-search" className="cursor-text text-muted group-focus-within:text-accent"><AdminIcon name="search" /></label>
          <input id="user-search" ref={searchInput} type="search" aria-label="Search by name or email" placeholder="Search name or email"
            autoComplete="off" spellCheck={false} onKeyDown={event => {
              if (event.key === "Escape" && !event.nativeEvent.isComposing) clearSearch();
            }}
            maxLength={100} value={search} onChange={event => {
              setNotice("");
              setSearch(event.target.value);
              if (!event.target.value.trim()) update({ q: "" });
            }} className={searchField} />
          {search && <button type="button" aria-label="Clear search" onClick={clearSearch} className={clearButton}>
            <AdminIcon name="close" />
          </button>}
        </div>
        <select aria-label="Filter by role" value={filters.role}
          onChange={e => update({ role: e.target.value, q: search.trim() })}
          className={cn(selectBase, filters.role ? selectActive : selectIdle)}>
          <option value="">All roles</option>
          {roles.map(role => <option key={role} value={role}>{role}</option>)}
        </select>
        <select aria-label="Filter by status" value={filters.status}
          onChange={e => update({ status: e.target.value, q: search.trim() })}
          className={cn(selectBase, filters.status ? selectActive : selectIdle)}>
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Blocked">Blocked</option>
        </select>
        <button type="button" onClick={reset} className={resetButton}>Reset</button>
      </form>
      {notice && <p className={noticeBox} role="status">{notice}</p>}
      {query.isPending ? <p className={emptyState} role="status">Loading accounts…</p>
        : query.isError ? (
          <div className={emptyState} role="alert">
            <span className="text-red">Couldn’t load users.</span>
            <button type="button" onClick={() => query.refetch()} className={softButton}>Try again</button>
          </div>
        ) : result && !result.data.length ? (
          <div className={emptyState} role="status">
            <span className={emptyTile}><AdminIcon name="users" /></span>
            {page > 1 ? (
              <>
                <h3 className={emptyTitle}>No more accounts</h3>
                <button type="button" onClick={() => update({ page: 1 })} className={softButton}>First page</button>
              </>
            ) : (
              <>
                <h3 className={emptyTitle}>No matching accounts</h3>
                <button type="button" onClick={reset} className={softButton}>Clear filters</button>
              </>
            )}
          </div>
        ) : result && (
          <>
            <table className="w-full table-fixed border-separate border-spacing-0 text-left @max-[760px]:block" aria-busy={updating}>
              <caption className="sr-only">Registered users, newest first</caption>
              <thead className="@max-[760px]:sr-only">
                <tr>
                  <th className={userHeadCell}>Account</th>
                  <th className={userHeadCell}>Role</th>
                  <th className={userHeadCell}>Status</th>
                  <th className={userHeadCell}>Joined</th>
                  <th className={userHeadCell}>Details</th>
                </tr>
              </thead>
              <tbody className={cn("transition-opacity duration-150 motion-reduce:transition-none @max-[760px]:block", updating && "opacity-[0.68]")}>
                {result.data.map(user => (
                  <tr key={user.id} className={listRow}>
                    <td className={cn(bodyCell, "@max-[760px]:w-full")}><UserIdentity user={user} self={user.id === memberId} /></td>
                    <td className={bodyCell}>
                      <span className={cn("inline-flex rounded-[2rem] px-3 py-[0.35rem] text-[0.79rem] font-[650]", roleTone(user.role))} data-role={user.role}>{user.role}</span>
                    </td>
                    <td className={bodyCell}>
                      <span className={cn(statusBadge, user.status === "Blocked" ? "text-red" : positiveTone)} data-status={user.status}>
                        <span aria-hidden="true" className="size-[0.48rem] shrink-0 rounded-full bg-current" />{user.status}
                      </span>
                    </td>
                    <td className={cn(bodyCell, "text-[0.84rem] text-muted @max-[420px]:basis-full")}>
                      <span className="hidden @max-[760px]:inline">Joined </span>{joined(user.createdAt)}
                    </td>
                    <td className={cn(bodyCell, "w-[6.3rem] text-right @max-[760px]:ml-auto @max-[760px]:w-auto @max-[420px]:ml-0 @max-[420px]:w-full")}>
                      <button type="button" disabled={updating} aria-label={"View " + user.email} onClick={() => { setNotice(""); setSelected(user.id); }}
                        className={viewButton}>
                        View <span className={viewChevron}><AdminIcon name="chevron" /></span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <nav className={paginationBar} aria-label="User pages">
              <button type="button" disabled={updating || page === 1} onClick={() => update({ page: page - 1 })} className={pageButton}>Previous</button>
              <span>Page {result.meta.page} of {result.meta.totalPages}</span>
              <button type="button" disabled={updating || page >= result.meta.totalPages} onClick={() => update({ page: page + 1 })} className={pageButton}>Next</button>
            </nav>
          </>
        )}
      {selected && <UserDialog memberId={memberId} userId={selected} close={() => setSelected("")}
        onSaved={message => { setSelected(""); setNotice(message); }} />}
    </section>
  );
}
