"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { AdminIcon } from "../AdminIcon";
import {
  bodyCell, countPill, directoryHeading, directoryPanel, directoryTitle, emptyState, emptyTile,
  emptyTitle, headCell, listRow, noticeBox, pageButton, paginationBar, positiveTone, softButton,
  statusBadge, viewButton, viewChevron,
} from "../ui";
import { joined } from "../users/UserIdentity";
import { ReviewDialog } from "./ReviewDialog";
import { listReviews, type ReviewRow } from "./reviewsApi";

const table = "w-full table-fixed border-separate border-spacing-0 text-left @max-[760px]:block";
const statusLabel = cn(statusBadge, positiveTone);

export function AdminReviews({ memberId }: { memberId: string }) {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ReviewRow>();
  const [notice, setNotice] = useState("");
  const query = useQuery({
    queryKey: ["admin", "reviews", memberId, page],
    queryFn: ({ signal }) => listReviews(memberId, { page }, signal),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === memberId ? previous : undefined,
    retry: false,
    gcTime: 0,
  });
  const result = query.data;
  const updating = query.isPlaceholderData;

  return (
    <section className={cn(directoryPanel, "@container")} aria-labelledby="reviews-title">
      <div className={directoryHeading}>
        <h2 id="reviews-title" className={directoryTitle}>Reviews</h2>
        {result && !query.isError && <span role="status" className={countPill}>{updating ? "Loading…" :
          result.meta.total + (result.meta.total === 1 ? " review" : " reviews")}</span>}
      </div>
      {notice && <p className={noticeBox} role="status">{notice}</p>}
      {query.isPending ? <p className={emptyState} role="status">Loading reviews…</p>
        : query.isError ? (
          <div className={emptyState} role="alert">
            <span className="text-red">Couldn’t load reviews.</span>
            <button type="button" onClick={() => query.refetch()} className={softButton}>Try again</button>
          </div>
        ) : result && !result.data.length ? (
          <div className={emptyState} role="status">
            <span className={emptyTile}><AdminIcon name="chat" /></span>
            <h3 className={emptyTitle}>No reviews yet</h3>
            <p>Customer feedback on products will appear here.</p>
          </div>
        ) : result && (
          <>
            <table className={table} aria-busy={updating}>
              <caption className="sr-only">Customer reviews, newest first</caption>
              <thead className="@max-[760px]:sr-only">
                <tr>
                  <th style={{ width: "17%" }} className={headCell}>Product</th>
                  <th style={{ width: "13%" }} className={headCell}>Reviewer</th>
                  <th style={{ width: "11%" }} className={headCell}>Rating</th>
                  <th style={{ width: "24%" }} className={headCell}>Review</th>
                  <th style={{ width: "11%" }} className={headCell}>Placed</th>
                  <th style={{ width: "10%" }} className={headCell}>Status</th>
                  <th className={headCell}>Action</th>
                </tr>
              </thead>
              <tbody className={cn("transition-opacity duration-150 motion-reduce:transition-none @max-[760px]:block", updating && "opacity-[0.68]")}>
                {result.data.map(review => (
                  <tr key={review.id} className={listRow}>
                    <td className={cn(bodyCell, "wrap-anywhere @max-[760px]:w-full")}>{review.product}</td>
                    <td className={cn(bodyCell, "wrap-anywhere")}>{review.reviewer}</td>
                    <td className={bodyCell}>
                      <span className="inline-flex gap-[2px]" role="img" aria-label={review.rating + " out of 5 stars"}>
                        {[1, 2, 3, 4, 5].map(value => (
                          <Star key={value} size={14} aria-hidden="true"
                            fill={value <= review.rating ? "currentColor" : "none"}
                            className={value <= review.rating ? "text-accent" : "text-muted opacity-[0.45]"} />
                        ))}
                      </span>
                    </td>
                    <td className={cn(bodyCell, "wrap-anywhere text-[0.84rem] text-muted @max-[420px]:basis-full")}>{review.comment}</td>
                    <td className={bodyCell}><span className="hidden @max-[760px]:inline">Placed </span><time dateTime={review.createdAt}>{joined(review.createdAt)}</time></td>
                    <td className={cn(bodyCell, "wrap-anywhere")}>
                      <span className={statusLabel} style={review.status === "Visible" ? undefined : { color: "var(--muted)" }}>
                        <span aria-hidden="true" className="size-[0.48rem] shrink-0 rounded-full bg-current" />{review.status}
                      </span>
                    </td>
                    <td className={cn(bodyCell, "w-[6.3rem] text-right @max-[760px]:ml-auto @max-[760px]:w-auto @max-[420px]:ml-0 @max-[420px]:w-full")}>
                      <button type="button" disabled={updating}
                        aria-label={(review.status === "Visible" ? "Moderate the review by " : "View the reason for ") + review.reviewer}
                        onClick={() => setSelected(review)} className={viewButton}>
                        {review.status === "Visible" ? "Moderate" : "Reason"} <span className={viewChevron}><AdminIcon name="chevron" /></span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <nav className={paginationBar} aria-label="Review pages">
              <button type="button" disabled={updating || page === 1} onClick={() => setPage(page - 1)} className={pageButton}>Previous</button>
              <span>Page {result.meta.page} of {result.meta.totalPages}</span>
              <button type="button" disabled={updating || page >= result.meta.totalPages} onClick={() => setPage(page + 1)} className={pageButton}>Next</button>
            </nav>
          </>
        )}
      {selected && <ReviewDialog memberId={memberId} review={selected}
        close={() => setSelected(undefined)}
        onModerated={message => { setNotice(message); setSelected(undefined); }} />}
    </section>
  );
}
