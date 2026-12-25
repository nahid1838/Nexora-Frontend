"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { AdminIcon } from "../AdminIcon";
import { joined } from "../users/UserIdentity";
import { ReviewDialog } from "./ReviewDialog";
import { listReviews, type ReviewRow } from "./reviewsApi";
import styles from "../users/users.module.css";
import stars from "./reviews.module.css";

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
    <section className={styles.directory} aria-labelledby="reviews-title">
      <div className={styles.heading}>
        <h2 id="reviews-title">Reviews</h2>
        {result && !query.isError && <span role="status">{updating ? "Loading…"
          : result.meta.total + (result.meta.total === 1 ? " review" : " reviews")}</span>}
      </div>
      {notice && <p className={styles.hint} role="status">{notice}</p>}
      {query.isPending ? <p className={styles.message} role="status">Loading reviews…</p>
        : query.isError ? <div className={styles.message} role="alert">Couldn’t load reviews.
          <button onClick={() => query.refetch()}>Try again</button></div>
        : result && !result.data.length ? (
          <div className={styles.message} role="status">No reviews yet.</div>
        ) : result && (
          <>
            <table className={styles.table} aria-busy={updating}>
              <caption className="sr-only">Customer reviews, newest first</caption>
              <thead>
                <tr>
                  <th style={{ width: "17%" }}>Product</th>
                  <th style={{ width: "13%" }}>Reviewer</th>
                  <th style={{ width: "11%" }}>Rating</th>
                  <th style={{ width: "24%" }}>Review</th>
                  <th style={{ width: "11%" }}>Placed</th>
                  <th style={{ width: "10%" }}>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {result.data.map(review => (
                  <tr key={review.id}>
                    <td style={{ overflowWrap: "anywhere" }}>{review.product}</td>
                    <td style={{ overflowWrap: "anywhere" }}>{review.reviewer}</td>
                    <td>
                      <span className={stars.stars} role="img"
                        aria-label={review.rating + " out of 5 stars"}>
                        {[1, 2, 3, 4, 5].map(value => (
                          <Star key={value} size={14} aria-hidden="true"
                            fill={value <= review.rating ? "currentColor" : "none"}
                            className={value <= review.rating ? stars.on : stars.off} />
                        ))}
                      </span>
                    </td>
                    <td style={{ overflowWrap: "anywhere" }}>{review.comment}</td>
                    <td><span className={styles.mobileLabel}>Placed </span><time dateTime={review.createdAt}>{joined(review.createdAt)}</time></td>
                    <td style={{ overflowWrap: "anywhere" }}>
                      <span className={styles.status}
                        style={review.status === "Visible" ? undefined : { color: "var(--muted)" }}>{review.status}</span>
                    </td>
                    <td>
                      <button disabled={updating}
                        aria-label={(review.status === "Visible" ? "Moderate the review by " : "View the reason for ") + review.reviewer}
                        onClick={() => setSelected(review)}>
                        {review.status === "Visible" ? "Moderate" : "Reason"} <AdminIcon name="chevron" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={styles.pagination}>
              <button disabled={updating || page === 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {result.meta.page} of {result.meta.totalPages}</span>
              <button disabled={updating || page >= result.meta.totalPages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </>
        )}
      {selected && <ReviewDialog memberId={memberId} review={selected}
        close={() => setSelected(undefined)}
        onModerated={message => { setNotice(message); setSelected(undefined); }} />}
    </section>
  );
}
