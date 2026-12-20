import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import ui from "../review.module.css";
import { moderate, type Action, type ProductDetails } from "./productsApi";

const prompts = {
  Approved: "This product will become visible in the marketplace.",
  Rejected: "The seller will see your reason and can revise the product for another review.",
  Archived: "This will hide the listing from the marketplace. Existing purchases will remain available.",
  Deleted: "This removes the listing from the catalog, carts and wishlists. Existing purchases are preserved. You cannot undo this here.",
};
export const labels = { Approved: "Approve", Rejected: "Reject", Archived: "Archive", Deleted: "Delete" };

type Props = {
  memberId: string;
  product: ProductDetails;
  action: Action;
  close: () => void;
  reload: () => void;
  saved: () => void;
};

export function DecisionDialog({ memberId, product, action, close, reload, saved }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const save = useMutation({
    mutationFn: () => moderate(memberId, product, action, reason),
    onSuccess: saved,
    retry: false,
  });
  const rejecting = action === "Rejected";
  const conflict = save.error instanceof ApiError && [404, 409].includes(save.error.status);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className={ui.dialog} aria-labelledby="decision-title"
      onCancel={event => { event.preventDefault(); if (!save.isPending) close(); }}>
      <div className={ui.heading}><h2 id="decision-title">{labels[action]} product?</h2></div>
      <strong>{product.name}</strong>
      <p className={ui.notice}>{prompts[action]}</p>
      <form onSubmit={event => {
        event.preventDefault();
        if (!save.isPending && !conflict && (!rejecting || reason.trim())) save.mutate();
      }}>
        {rejecting && (
          <div className="mt-4">
            <label htmlFor="rejection">Reason for rejection</label>
            <textarea id="rejection" required rows={4} disabled={save.isPending} maxLength={1500}
              placeholder="Explain what the seller needs to change." value={reason} onChange={e => setReason(e.target.value)} />
            <small>{reason.length} / 1,500 characters</small>
          </div>
        )}
        {save.isError && <p role="alert">{save.error instanceof ApiError && save.error.status < 500
          ? save.error.message : "Couldn’t confirm this decision. Refresh the product to check its status."}</p>}
        <div className={ui.actions}>
          <button type="button" disabled={save.isPending} onClick={close}>Cancel</button>
          {conflict ? <button type="button" onClick={reload}>Reload product</button> : (
            <button type="submit" className={rejecting || action === "Deleted" ? ui.reject : ui.primary}
              disabled={save.isPending || (rejecting && !reason.trim())}>
              {save.isPending ? "Saving…" : labels[action] + " product"}
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}
