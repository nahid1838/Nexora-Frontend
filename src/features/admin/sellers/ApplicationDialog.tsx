import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import { AdminIcon } from "../AdminIcon";
import { inspectApplication, reviewApplication, type Decision } from "./reviewApi";
import styles from "./applications.module.css";

type Props = {
  memberId: string;
  id: string;
  onClose: () => void;
  onReviewed: (message: string) => void;
};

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
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="review-title"
      onCancel={event => { event.preventDefault(); if (!save.isPending) onClose(); }}>
      <div className={styles.heading}>
        <h2 id="review-title">Application details</h2>
        <button aria-label="Close application" disabled={save.isPending} onClick={onClose}><AdminIcon name="close" /></button>
      </div>
      {query.isFetching ? <p role="status">Loading details…</p> : query.isError ? (
        <p role="alert">Couldn’t load this application. <button onClick={() => query.refetch()}>Try again</button></p>
      ) : application && (
        <>
          <div className={styles.store}>
            <h3>{application.storeName}</h3>
            <span className={styles.badge} data-status={application.status}>{application.status}</span>
          </div>
          <dl className={styles.details}>
            <div><dt>Store description</dt><dd>{application.description}</dd></div>
            <div><dt>Contact</dt><dd>{application.contact}</dd></div>
            <div><dt>Applicant ID</dt><dd>{application.buyerId}</dd></div>
            <div><dt>Submitted</dt><dd>{new Date(application.createdAt).toLocaleString()}</dd></div>
            {application.reviewedAt && <div><dt>Reviewed</dt><dd>{new Date(application.reviewedAt).toLocaleString()}</dd></div>}
            {application.reason && <div><dt>Feedback</dt><dd>{application.reason}</dd></div>}
          </dl>
          {application.status === "Pending" && (application.buyerId === memberId ? (
            <p className={styles.notice}>Another Admin must review your application.</p>
          ) : !decision ? (
            <div className={styles.actions}>
              <button className={styles.reject} onClick={() => setDecision("Rejected")}><AdminIcon name="close" />Reject</button>
              <button className={styles.primary} onClick={() => setDecision("Approved")}><AdminIcon name="check" />Approve</button>
            </div>
          ) : (
            <form onSubmit={event => {
              event.preventDefault();
              if (save.isPending || stale || (rejecting && !reason.trim())) return;
              save.mutate(rejecting ? { status: "Rejected", reason: reason.trim() } : { status: "Approved" });
            }}>
              {rejecting ? (
                <>
                  <label htmlFor="reason">Feedback for the applicant</label>
                  <textarea id="reason" autoFocus required maxLength={1500} rows={4} value={reason} disabled={save.isPending}
                    placeholder="Explain what needs to change before they reapply."
                    onChange={event => setReason(event.target.value)} />
                  <small>{reason.length} / 1,500 characters</small>
                </>
              ) : (
                <p className={styles.notice}>Approve this store and grant Seller access? The applicant’s current sessions will end.</p>
              )}
              {save.isError && <p role="alert">{save.error instanceof ApiError && save.error.status < 500
                ? save.error.message : "Couldn’t confirm the decision. Reload the application to check its status."}</p>}
              <div className={styles.actions}>
                <button type="button" disabled={save.isPending} onClick={() => { setDecision(undefined); save.reset(); }}>Cancel</button>
                {stale ? (
                  <button type="button" onClick={() => { setDecision(undefined); save.reset(); query.refetch(); }}>Reload details</button>
                ) : (
                  <button type="submit" className={rejecting ? styles.reject : styles.primary}
                    disabled={save.isPending || (rejecting && !reason.trim())}>
                    {save.isPending ? "Saving…" : rejecting ? "Confirm rejection" : "Confirm approval"}
                  </button>
                )}
              </div>
            </form>
          ))}
        </>
      )}
    </dialog>
  );
}
