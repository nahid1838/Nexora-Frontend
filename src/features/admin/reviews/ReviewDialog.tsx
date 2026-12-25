"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import { AdminIcon } from "../AdminIcon";
import { joined } from "../users/UserIdentity";
import { moderateReview, type ReviewRow } from "./reviewsApi";
import styles from "../review.module.css";

type Props = {
  memberId: string;
  review: ReviewRow;
  close: () => void;
  onModerated: (message: string) => void;
};

export function ReviewDialog({ memberId, review, close, onModerated }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const cache = useQueryClient();
  const save = useMutation({
    mutationFn: (value: string) => moderateReview(memberId, review.id, value),
    onSuccess: () => {
      onModerated("Review hidden. The product rating summary was recalculated.");
    },
    onError: () => {
      // Another Admin may have hidden this review while the dialog was open.
      void cache.invalidateQueries({ queryKey: ["admin", "reviews"] });
    },
  });

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  const hidden = review.status !== "Visible";
  const stale = save.error instanceof ApiError && save.error.status === 409;

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="review-dialog-title"
      onCancel={event => { event.preventDefault(); if (!save.isPending) close(); }}>
      <div className={styles.heading}>
        <h2 id="review-dialog-title">Review details</h2>
        <button aria-label="Close review" disabled={save.isPending} onClick={close}><AdminIcon name="close" /></button>
      </div>
      <div className={styles.store}>
        <h3>{review.product}</h3>
        <span className={styles.badge} data-status={review.status}
          style={review.status === "Visible" ? { color: "light-dark(#076855, #71e6ca)" } : undefined}>
          {review.status}
        </span>
      </div>
      <dl className={styles.details}>
        <div><dt>Reviewer</dt><dd>{review.reviewer}</dd></div>
        <div><dt>Rating</dt><dd>{review.rating} out of 5</dd></div>
        <div><dt>Posted</dt><dd>{joined(review.createdAt)}</dd></div>
        <div><dt>Comment</dt><dd>{review.comment}</dd></div>
        {hidden && review.moderatedAt && <div><dt>Moderated</dt><dd>{joined(review.moderatedAt)}</dd></div>}
        {hidden && <div><dt>Reason</dt><dd>{review.moderationReason ?? "No reason recorded."}</dd></div>}
      </dl>
      {hidden ? (
        <div className={styles.actions}>
          <button type="button" onClick={close}>Close</button>
        </div>
      ) : stale ? (
        <>
          <p role="alert">Another Admin already hid this review while this dialog was open.</p>
          <div className={styles.actions}>
            <button type="button" onClick={close}>Close and refresh</button>
          </div>
        </>
      ) : (
        <form onSubmit={event => {
          event.preventDefault();
          const value = reason.trim();
          if (save.isPending || !value) return;
          save.mutate(value);
        }}>
          <label htmlFor="moderation-reason">Reason for hiding this review</label>
          <textarea id="moderation-reason" autoFocus required maxLength={1500} rows={4} value={reason}
            disabled={save.isPending}
            placeholder="Explain why this review should stop appearing on the product."
            onChange={event => setReason(event.target.value)} />
          <small>{reason.length} / 1,500 characters</small>
          {save.isError && <p role="alert">{save.error instanceof ApiError && save.error.status < 500
            ? save.error.message : "Couldn’t hide this review. Check its status and try again."}</p>}
          <div className={styles.actions}>
            <button type="button" disabled={save.isPending} onClick={close}>Cancel</button>
            <button type="submit" className={styles.reject} disabled={save.isPending || !reason.trim()}>
              {save.isPending ? "Hiding…" : "Hide review"}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
