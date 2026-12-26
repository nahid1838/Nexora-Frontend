"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { AdminIcon } from "../AdminIcon";
import {
  directoryHeading, directoryPanel, directoryTitle, emptyState, emptyTile, emptyTitle, noticeBox,
  pageButton, paginationBar, refreshButton, reviewBadge, reviewBadgeDot, reviewStatusTone, softButton,
  summaryText,
} from "../ui";
import { ApplicationApplicant } from "./ApplicantAvatar";
import { ApplicationDialog } from "./ApplicationDialog";
import { listApplications, type Filter } from "./reviewApi";

const filters: Filter[] = ["Pending", "Approved", "Rejected", "All"];

const filterGroup =
  "grid w-fit grid-cols-4 gap-1 rounded-[1.1rem] bg-canvas p-[0.3rem] @max-[530px]:w-full @max-[530px]:grid-cols-2";
const filterButton =
  "flex min-h-11 cursor-pointer items-center justify-center gap-[0.6rem] rounded-[0.85rem] px-4 py-[0.65rem] text-[0.9rem] font-[620] transition-colors duration-200 disabled:cursor-default! disabled:opacity-55 motion-reduce:transition-none @max-[530px]:px-[0.35rem]";
const activeFilter = "bg-active text-white shadow-[0_5px_12px_#464be52e]";
const idleFilter = "text-muted enabled:hover:bg-soft";
const list = "m-0 list-none p-0 motion-safe:animate-enter";
const row =
  "grid grid-cols-[auto_minmax(0,1fr)_8rem_7rem] items-center gap-4 border-t border-line px-[0.45rem] py-[1.2rem] transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--soft)_50%,transparent)] focus-within:bg-[color-mix(in_srgb,var(--soft)_50%,transparent)] motion-reduce:transition-none @max-[530px]:grid-cols-[auto_minmax(0,1fr)] @max-[530px]:gap-[0.8rem] @max-[530px]:px-0 @max-[530px]:py-4";
const rowTitle = "text-base font-[670] tracking-[-0.02em] wrap-anywhere";
const rowDate = "block text-[0.84rem] text-muted";
const rowBadge = "@max-[530px]:col-span-full @max-[530px]:row-start-2";
const rowButton =
  "group flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-[0.85rem] bg-soft px-[0.55rem] py-[0.65rem] font-[620] text-accent transition-colors duration-200 disabled:cursor-default! disabled:opacity-50 motion-reduce:transition-none @max-[530px]:col-start-2 @max-[530px]:row-start-2 @max-[530px]:justify-self-end [&_svg]:size-4";
const rowChevron =
  "inline-flex shrink-0 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none";
const pages = cn(paginationBar, "mt-0 border-t border-line pt-4");

export function ApplicationQueue({ memberId }: { memberId: string }) {
  const [filter, setFilter] = useState<Filter>("Pending");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState("");
  const [notice, setNotice] = useState("");
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ["admin", "applications", memberId, filter, page],
    queryFn: ({ signal }) => listApplications(memberId, filter, page, signal),
    gcTime: 0,
    retry: false,
  });
  const result = query.data;

  function reviewed(message: string) {
    setSelected("");
    setNotice(message);
    // A decision removes one row from Pending, but it stays in All.
    if (filter === "Pending" && page > 1 && result?.data.length === 1) setPage(page - 1);
    void cache.invalidateQueries({ queryKey: ["admin"] });
  }

  return (
    <section className={cn(directoryPanel, "@container")} aria-labelledby="applications-title">
      <div className={cn(directoryHeading, "justify-between")}>
        <h2 id="applications-title" className={directoryTitle}>Seller applications</h2>
        <button type="button" aria-label="Refresh applications" title="Refresh applications" disabled={query.isFetching}
          onClick={() => { setNotice(""); query.refetch(); }} className={refreshButton}><AdminIcon name="refresh" /></button>
      </div>
      <div className={filterGroup} role="group" aria-label="Application status">
        {filters.map(status => (
          <button key={status} type="button" aria-pressed={filter === status}
            onClick={() => { setFilter(status); setPage(1); setNotice(""); }}
            className={cn(filterButton, filter === status ? activeFilter : idleFilter)}>{status}</button>
        ))}
      </div>
      {notice && <p className={noticeBox} role="status">{notice}</p>}
      {query.isPending ? <p className={emptyState} role="status">Loading applications…</p>
        : query.isError || !result ? (
          <div className={emptyState} role="alert">
            <span className="text-red">Couldn’t load applications.</span>
            <button type="button" onClick={() => query.refetch()} className={softButton}>Try again</button>
          </div>
        ) : result.data.length === 0 ? (
          <div className={emptyState} role="status">
            <span className={emptyTile}><AdminIcon name="store" /></span>
            {page > 1 ? <button type="button" onClick={() => setPage(1)} className={softButton}>Return to the first page</button> : (
              <>
                <h3 className={emptyTitle}>{filter === "Pending" ? "No applications to review" :
                  filter === "All" ? "No applications yet" : "No " + filter.toLowerCase() + " applications"}</h3>
                {filter === "Pending" && <p>New seller requests will appear here.</p>}
              </>
            )}
          </div>
        ) : (
          <>
            <p className={summaryText}>{result.meta.total} {result.meta.total === 1 ? "application" : "applications"} · Newest first</p>
            <ul className={list}>
              {result.data.map(application => (
                <li key={application.id} className={row}>
                  <ApplicationApplicant memberId={memberId} applicationId={application.id} storeName={application.storeName} />
                  <div className="min-w-0">
                    <h3 className={rowTitle}>{application.storeName}</h3>
                    <time dateTime={application.createdAt} className={rowDate}>Submitted {new Date(application.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</time>
                  </div>
                  <span className={cn(reviewBadge, reviewStatusTone(application.status), rowBadge)} data-status={application.status}>
                    <span aria-hidden="true" className={reviewBadgeDot} />{application.status}
                  </span>
                  <button type="button" onClick={() => { setSelected(application.id); setNotice(""); }} className={rowButton}>
                    {application.status === "Pending" ? "Review" : "View"}
                    <span className="sr-only"> {application.storeName}</span>
                    <span className={rowChevron}><AdminIcon name="chevron" /></span>
                  </button>
                </li>
              ))}
            </ul>
            {result.meta.totalPages > 1 && (
              <nav className={pages} aria-label="Application pages">
                <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)} className={pageButton}>Previous</button>
                <span>Page {page} of {result.meta.totalPages}</span>
                <button type="button" disabled={page >= result.meta.totalPages} onClick={() => setPage(page + 1)} className={pageButton}>Next</button>
              </nav>
            )}
          </>
        )}
      {selected && <ApplicationDialog memberId={memberId} id={selected} onClose={() => setSelected("")} onReviewed={reviewed} />}
    </section>
  );
}
