"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import shell from "../admin.module.css";
import { AdminIcon } from "../AdminIcon";
import { alertBox, dangerButton, dialogActions, dialogCloseButton, dialogSection, dialogTextarea, infoBox, primaryButton, softButton } from "../ui";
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

type IconName = Parameters<typeof AdminIcon>[0]["name"];
const actionIcons: Record<Action, IconName> = { Approved: "check", Rejected: "close", Archived: "box", Deleted: "close" };
const dialogPanel = "m-auto max-h-[90dvh] w-[min(36rem,94vw)] overflow-hidden rounded-3xl border border-line bg-panel p-0 text-[0.9rem] text-ink shadow-[0_28px_80px_#08092259] backdrop:bg-[#090b2699] backdrop:backdrop-blur-[4px] motion-safe:open:animate-enter";
const fieldLabel = "text-[0.74rem] font-medium text-muted";

export function DecisionDialog({ memberId, product, action, close, reload, saved }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const save = useMutation({
    mutationFn: () => moderate(memberId, product, action, reason),
    onSuccess: saved,
    retry: false,
  });
  const rejecting = action === "Rejected";
  const destructive = rejecting || action === "Deleted";
  const conflict = save.error instanceof ApiError && [404, 409].includes(save.error.status);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className={cn(shell.modal, dialogPanel)} aria-labelledby="decision-title"
      onCancel={event => { event.preventDefault(); if (!save.isPending) close(); }}>
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-4 sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className={cn(
              "grid size-10 shrink-0 place-items-center rounded-2xl sm:size-11",
              destructive ? "bg-[color-mix(in_srgb,var(--red)_10%,transparent)] text-red" : "bg-soft text-accent",
            )}><AdminIcon name={actionIcons[action]} /></span>
            <h2 id="decision-title" className="text-[1.3rem] font-[720] tracking-[-0.04em]">{labels[action]} product?</h2>
          </div>
          <button type="button" aria-label="Close decision" disabled={save.isPending} onClick={close} className={dialogCloseButton}><AdminIcon name="close" /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-7 sm:py-6">
          <div className="grid gap-5">
            <section aria-labelledby="decision-product-heading" className={dialogSection}>
              <p className={fieldLabel}>Product</p>
              <h3 id="decision-product-heading" className="mt-1 text-[1rem] leading-snug font-bold tracking-[-0.02em] wrap-anywhere">{product.name}</h3>
            </section>
            <form onSubmit={event => {
              event.preventDefault();
              if (!save.isPending && !conflict && (!rejecting || reason.trim())) save.mutate();
            }} className={cn(dialogSection, "grid gap-4 motion-safe:animate-enter")}>
              <p className={infoBox}>{prompts[action]}</p>
              {rejecting && (
                <div>
                  <label htmlFor="rejection" className="block font-[650]">Reason for rejection</label>
                  <textarea id="rejection" autoFocus required rows={4} disabled={save.isPending} maxLength={1500}
                    placeholder="Explain what the seller needs to change." value={reason}
                    onChange={e => setReason(e.target.value)} className={dialogTextarea} />
                  <small className="mt-1 block text-right text-[0.84rem] text-muted">{reason.length} / 1,500 characters</small>
                </div>
              )}
              {save.isError && <p role="alert" className={alertBox}>{save.error instanceof ApiError && save.error.status < 500
                ? save.error.message : "Couldn’t confirm this decision. Refresh the product to check its status."}</p>}
              <div className={cn(dialogActions, "border-t border-line pt-4")}>
                <button type="button" disabled={save.isPending} onClick={close} className={softButton}>Cancel</button>
                {conflict ? <button type="button" onClick={reload} className={primaryButton}>Reload product</button> : (
                  <button type="submit" className={destructive ? dangerButton : primaryButton}
                    disabled={save.isPending || (rejecting && !reason.trim())}>
                    {save.isPending ? "Saving…" : labels[action] + " product"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </dialog>
  );
}
