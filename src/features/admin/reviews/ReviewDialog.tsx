"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import shell from "../admin.module.css";
import { AdminIcon } from "../AdminIcon";
import {
  alertBox, dangerButton, dialogActions, dialogCloseButton, dialogSection, dialogTextarea, positiveTone,
  reviewBadge, reviewBadgeDot, softButton,
} from "../ui";
import { joined } from "../users/UserIdentity";
import { moderateReview, type ReviewRow } from "./reviewsApi";

type Props = {
  memberId: string;
  review: ReviewRow;
  close: () => void;
  onModerated: (message: string) => void;
};

type IconName = Parameters<typeof AdminIcon>[0]["name"];

const dialogPanel = "m-auto max-h-[90dvh] w-[min(40rem,94vw)] overflow-hidden rounded-3xl border border-line bg-panel p-0 text-[0.9rem] text-ink shadow-[0_28px_80px_#08092259] backdrop:bg-[#090b2699] backdrop:backdrop-blur-[4px] motion-safe:open:animate-enter";
const iconTile = "grid size-9 shrink-0 place-items-center rounded-xl bg-soft text-accent";
const sectionTitle = "text-[0.95rem] font-bold tracking-[-0.02em]";
const fieldLabel = "text-[0.74rem] font-medium text-muted";
const fieldValue = "mt-1 text-[0.9rem] leading-relaxed font-medium whitespace-pre-wrap wrap-anywhere";

function SectionHeading({ id, icon, title }: { id: string; icon: IconName; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className={iconTile}><AdminIcon name={icon} /></span>
      <h3 id={id} className={sectionTitle}>{title}</h3>
    </div>
  );
}

function Detail({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className={fieldLabel}>{label}</dt>
      <dd className={fieldValue}>{children}</dd>
    </div>
  );
}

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
    <dialog ref={dialog} className={cn(shell.modal, dialogPanel)} aria-labelledby="review-dialog-title"
      onCancel={event => { event.preventDefault(); if (!save.isPending) close(); }}>
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-4 sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-2xl bg-soft text-accent sm:size-11"><AdminIcon name="chat" /></span>
            <h2 id="review-dialog-title" className="text-[1.3rem] font-[720] tracking-[-0.04em]">Review details</h2>
          </div>
          <button type="button" aria-label="Close review" disabled={save.isPending} onClick={close} className={dialogCloseButton}><AdminIcon name="close" /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-7 sm:py-6">
          <div className="grid gap-5">
            <section aria-labelledby="review-product-heading" className={dialogSection}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span aria-hidden="true" className={iconTile}><AdminIcon name="box" /></span>
                  <div className="min-w-0">
                    <p className={fieldLabel}>Product</p>
                    <h3 id="review-product-heading" className="mt-1 text-[1rem] leading-snug font-bold tracking-[-0.02em] wrap-anywhere">{review.product}</h3>
                  </div>
                </div>
                <span className={cn(reviewBadge, review.status === "Visible" ? positiveTone : "text-muted")} data-status={review.status}>
                  <span aria-hidden="true" className={reviewBadgeDot} />{review.status}
                </span>
              </div>
              <dl className="mt-4 grid gap-x-5 gap-y-4 border-t border-line pt-4 sm:grid-cols-2">
                <Detail label="Reviewer">{review.reviewer}</Detail>
                <Detail label="Posted"><time dateTime={review.createdAt}>{joined(review.createdAt)}</time></Detail>
                <Detail label="Rating" className="sm:col-span-2">
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <span aria-hidden="true" className="inline-flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map(value => (
                        <Star key={value} size={15} aria-hidden="true"
                          fill={value <= review.rating ? "currentColor" : "none"}
                          className={value <= review.rating ? "text-accent" : "text-muted opacity-[0.45]"} />
                      ))}
                    </span>
                    <span>{review.rating} out of 5</span>
                  </span>
                </Detail>
                <Detail label="Comment" className="sm:col-span-2">{review.comment}</Detail>
              </dl>
            </section>
            {hidden ? (
              <>
                <section aria-labelledby="review-moderation-heading" className={dialogSection}>
                  <SectionHeading id="review-moderation-heading" icon="shield" title="Moderation" />
                  <dl className="mt-4 grid gap-4">
                    {review.moderatedAt && (
                      <Detail label="Moderated"><time dateTime={review.moderatedAt}>{joined(review.moderatedAt)}</time></Detail>
                    )}
                    <div className="min-w-0">
                      <dt className={fieldLabel}>Reason</dt>
                      <dd className="mt-1.5 rounded-xl bg-panel px-3.5 py-3 text-[0.9rem] leading-relaxed font-medium whitespace-pre-wrap wrap-anywhere">
                        {review.moderationReason ?? "No reason recorded."}
                      </dd>
                    </div>
                  </dl>
                </section>
                <div className={dialogActions}>
                  <button type="button" onClick={close} className={softButton}>Close</button>
                </div>
              </>
            ) : stale ? (
              <>
                <p role="alert" className={alertBox}>Another Admin already hid this review while this dialog was open.</p>
                <div className={dialogActions}>
                  <button type="button" onClick={close} className={softButton}>Close and refresh</button>
                </div>
              </>
            ) : (
              <form onSubmit={event => {
                event.preventDefault();
                const value = reason.trim();
                if (save.isPending || !value) return;
                save.mutate(value);
              }} className={cn(dialogSection, "grid gap-4")}>
                <div>
                  <label htmlFor="moderation-reason" className="block font-[650]">Reason for hiding this review</label>
                  <textarea id="moderation-reason" autoFocus required maxLength={1500} rows={4} value={reason}
                    disabled={save.isPending}
                    placeholder="Explain why this review should stop appearing on the product."
                    onChange={event => setReason(event.target.value)} className={dialogTextarea} />
                  <small className="mt-1 block text-right text-[0.84rem] text-muted">{reason.length} / 1,500 characters</small>
                </div>
                {save.isError && <p role="alert" className={alertBox}>{save.error instanceof ApiError && save.error.status < 500
                  ? save.error.message : "Couldn’t hide this review. Check its status and try again."}</p>}
                <div className={cn(dialogActions, "border-t border-line pt-4")}>
                  <button type="button" disabled={save.isPending} onClick={close} className={softButton}>Cancel</button>
                  <button type="submit" className={dangerButton} disabled={save.isPending || !reason.trim()}>
                    {save.isPending ? "Hiding…" : "Hide review"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
