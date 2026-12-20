"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminIcon } from "../AdminIcon";
import { ApplicationDialog } from "./ApplicationDialog";
import { listApplications, type Filter } from "./reviewApi";
import styles from "./applications.module.css";

const filters: Filter[] = ["Pending", "Approved", "Rejected", "All"];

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
    <section className={styles.queue} aria-labelledby="applications-title">
      <div className={styles.heading}>
        <h2 id="applications-title">Seller applications</h2>
        <button aria-label="Refresh applications" title="Refresh applications" disabled={query.isFetching}
          onClick={() => { setNotice(""); query.refetch(); }}><AdminIcon name="refresh" /></button>
      </div>
      <div className={styles.filters} role="group" aria-label="Application status">
        {filters.map(status => (
          <button key={status} aria-pressed={filter === status}
            onClick={() => { setFilter(status); setPage(1); setNotice(""); }}>{status}</button>
        ))}
      </div>
      {notice && <p className={styles.notice} role="status">{notice}</p>}
      {query.isPending ? <p className={styles.empty} role="status">Loading applications…</p>
        : query.isError || !result ? (
          <div className={styles.empty} role="alert">Couldn’t load applications.
            <button onClick={() => query.refetch()}>Try again</button>
          </div>
        ) : result.data.length === 0 ? (
          <div className={styles.empty} role="status">
            <span className={styles.tile}><AdminIcon name="store" /></span>
            {page > 1 ? <button onClick={() => setPage(1)}>Return to the first page</button> : (
              <>
                <h3>{filter === "Pending" ? "No applications to review" :
                  filter === "All" ? "No applications yet" : "No " + filter.toLowerCase() + " applications"}</h3>
                {filter === "Pending" && <p>New seller requests will appear here.</p>}
              </>
            )}
          </div>
        ) : (
          <>
            <p className={styles.summary}>{result.meta.total} {result.meta.total === 1 ? "application" : "applications"} · Newest first</p>
            <ul>
              {result.data.map(application => (
                <li key={application.id} className={styles.row}>
                  <span className={styles.tile}><AdminIcon name="store" /></span>
                  <div>
                    <h3>{application.storeName}</h3>
                    <time dateTime={application.createdAt}>Submitted {new Date(application.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</time>
                  </div>
                  <span className={styles.badge} data-status={application.status}>{application.status}</span>
                  <button onClick={() => { setSelected(application.id); setNotice(""); }}>
                    {application.status === "Pending" ? "Review" : "View"}
                    <span className="sr-only"> {application.storeName}</span><AdminIcon name="chevron" />
                  </button>
                </li>
              ))}
            </ul>
            {result.meta.totalPages > 1 && (
              <nav className={styles.pages} aria-label="Application pages">
                <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                <span>Page {page} of {result.meta.totalPages}</span>
                <button disabled={page >= result.meta.totalPages} onClick={() => setPage(page + 1)}>Next</button>
              </nav>
            )}
          </>
        )}
      {selected && <ApplicationDialog memberId={memberId} id={selected} onClose={() => setSelected("")} onReviewed={reviewed} />}
    </section>
  );
}
