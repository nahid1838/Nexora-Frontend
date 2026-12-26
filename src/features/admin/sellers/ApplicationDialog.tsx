"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import shell from "../admin.module.css";
import { AdminIcon } from "../AdminIcon";
import {
  alertBox, dangerButton, dialogActions, dialogCloseButton, dialogSection, dialogTextarea, infoBox,
  primaryButton, reviewBadge, reviewBadgeDot, reviewStatusTone, softButton,
} from "../ui";
import { ApplicantAvatar } from "./ApplicantAvatar";
import { inspectApplication, reviewApplication, type Decision } from "./reviewApi";

type Props = {
  memberId: string;
  id: string;
  onClose: () => void;
  onReviewed: (message: string) => void;
};

const dialogPanel = "m-auto max-h-[90dvh] w-[min(40rem,94vw)] overflow-hidden rounded-3xl border border-line bg-panel p-0 text-[0.9rem] text-ink shadow-[0_28px_80px_#08092259] backdrop:bg-[#090b2699] backdrop:backdrop-blur-[4px] motion-safe:open:animate-enter";
const fieldLabel = "text-[0.74rem] font-medium text-muted";
const fieldValue = "mt-1 text-[0.9rem] leading-relaxed font-medium whitespace-pre-wrap wrap-anywhere";
const actionButton = "flex items-center justify-center gap-2 [&_svg]:size-[18px]";

function Detail({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className={fieldLabel}>{label}</dt>
      <dd className={fieldValue}>{children}</dd>
    </div>
  );
}

export function ApplicationDialog({ memberId, id, onClose, onReviewed }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [decision, setDecision] = useState<Decision["status"]>();
  const [reason, setReason] = useState("");
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ["admin", "application", memberId, id],
    queryFn: ({ signal }) => inspectApplication(memberId, id, signal),
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const application = query.data;
  const save = useMutation({
    mutationFn: (edit: Decision) => reviewApplication(memberId, id, edit),
    onSuccess: (_, edit) => {
      const message = edit.status === "Approved"
        ? " approved. The applicant can sign in again as a Seller."
        : " rejected. The applicant can read your feedback and reapply.";
      onReviewed(application?.storeName + message);
    },
    onError: () => {
      // Another Admin may have decided this application while the dialog was open.
      void cache.invalidateQueries({ queryKey: ["admin", "applications"] });
    },
  });

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  const rejecting = decision === "Rejected";
  const stale = save.error instanceof ApiError && save.error.status === 409;

  return (
    <dialog ref={dialog} className={cn(shell.modal, dialogPanel)} aria-labelledby="review-title"
      onCancel={event => { event.preventDefault(); if (!save.isPending) onClose(); }}>
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-4 sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-2xl bg-soft text-accent sm:size-11"><AdminIcon name="store" /></span>
            <h2 id="review-title" className="text-[1.3rem] font-[720] tracking-[-0.04em]">Application details</h2>
          </div>
          <button type="button" aria-label="Close application" disabled={save.isPending} onClick={onClose} className={dialogCloseButton}><AdminIcon name="close" /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-7 sm:py-6">
          {query.isFetching ? <p role="status" className="py-10 text-center text-muted">Loading details…</p>
            : query.isError ? (
              <div role="alert" className={cn(alertBox, "flex flex-wrap items-center justify-between gap-3")}>
                <span>Couldn’t load this application.</span>
                <button type="button" onClick={() => query.refetch()} className={softButton}>Try again</button>
              </div>
            ) : application && (
              <div className="grid gap-5">
                <section aria-labelledby="application-store-heading" className={dialogSection}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <ApplicantAvatar memberId={memberId} buyerId={application.buyerId} storeName={application.storeName} />
                      <div className="min-w-0">
                        <p className={fieldLabel}>Store</p>
                        <h3 id="application-store-heading" className="mt-1 text-[1.02rem] leading-snug font-bold tracking-[-0.02em] wrap-anywhere">{application.storeName}</h3>
                      </div>
                    </div>
                    <span className={cn(reviewBadge, reviewStatusTone(application.status))} data-status={application.status}>
                      <span aria-hidden="true" className={reviewBadgeDot} />{application.status}
                    </span>
                  </div>
                  <dl className="mt-4 grid gap-x-5 gap-y-4 border-t border-line pt-4 sm:grid-cols-2">
                    <Detail label="Store description" className="sm:col-span-2">{application.description}</Detail>
                    <Detail label="Contact">{application.contact}</Detail>
                    <Detail label="Applicant ID"><span className="font-mono text-[0.82rem] wrap-anywhere">{application.buyerId}</span></Detail>
                    <Detail label="Submitted"><time dateTime={application.createdAt}>{new Date(application.createdAt).toLocaleString()}</time></Detail>
                    {application.reviewedAt && (
                      <Detail label="Reviewed"><time dateTime={application.reviewedAt}>{new Date(application.reviewedAt).toLocaleString()}</time></Detail>
                    )}
                    {application.reason && (
                      <div className="min-w-0 sm:col-span-2">
                        <dt className={fieldLabel}>Feedback</dt>
                        <dd className="mt-1.5 rounded-xl bg-panel px-3.5 py-3 text-[0.9rem] leading-relaxed font-medium whitespace-pre-wrap wrap-anywhere">{application.reason}</dd>
                      </div>
                    )}
                  </dl>
                </section>
                {application.status === "Pending" && (application.buyerId === memberId ? (
                  <p className={cn(infoBox, "motion-safe:animate-enter")}>Another Admin must review your application.</p>
                ) : !decision ? (
                  <div className={cn(dialogActions, "motion-safe:animate-enter")}>
                    <button type="button" onClick={() => setDecision("Rejected")} className={cn(dangerButton, actionButton)}><AdminIcon name="close" />Reject</button>
                    <button type="button" onClick={() => setDecision("Approved")} className={cn(primaryButton, actionButton)}><AdminIcon name="check" />Approve</button>
                  </div>
                ) : (
                  <form onSubmit={event => {
                    event.preventDefault();
                    if (save.isPending || stale || (rejecting && !reason.trim())) return;
                    save.mutate(rejecting ? { status: "Rejected", reason: reason.trim() } : { status: "Approved" });
                  }} className={cn(dialogSection, "grid gap-4 motion-safe:animate-enter")}>
                    {rejecting ? (
                      <div>
                        <label htmlFor="reason" className="block font-[650]">Feedback for the applicant</label>
                        <textarea id="reason" autoFocus required maxLength={1500} rows={4} value={reason} disabled={save.isPending}
                          placeholder="Explain what needs to change before they reapply."
                          onChange={event => setReason(event.target.value)} className={dialogTextarea} />
                        <small className="mt-1 block text-right text-[0.84rem] text-muted">{reason.length} / 1,500 characters</small>
                      </div>
                    ) : (
                      <p className={infoBox}>Approve this store and grant Seller access? The applicant’s current sessions will end.</p>
                    )}
                    {save.isError && <p role="alert" className={alertBox}>{save.error instanceof ApiError && save.error.status < 500
                      ? save.error.message : "Couldn’t confirm the decision. Reload the application to check its status."}</p>}
                    <div className={cn(dialogActions, "border-t border-line pt-4")}>
                      <button type="button" disabled={save.isPending} onClick={() => { setDecision(undefined); save.reset(); }} className={softButton}>Cancel</button>
                      {stale ? (
                        <button type="button" onClick={() => { setDecision(undefined); save.reset(); query.refetch(); }} className={primaryButton}>Reload details</button>
                      ) : (
                        <button type="submit" className={cn(rejecting ? dangerButton : primaryButton, actionButton)}
                          disabled={save.isPending || (rejecting && !reason.trim())}>
                          {save.isPending ? "Saving…" : rejecting ? "Confirm rejection" : "Confirm approval"}
                        </button>
                      )}
                    </div>
                  </form>
                ))}
              </div>
            )}
        </div>
      </div>
    </dialog>
  );
}
