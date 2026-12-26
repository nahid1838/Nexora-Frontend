"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { price } from "@/components/marketplace/ProductCard";
import { cn } from "@/lib/utils";
import shell from "../admin.module.css";
import { AdminIcon } from "../AdminIcon";
import {
  alertBox, dialogCloseButton, dialogSection, positiveTone, softButton, statusBadge, statusTone,
} from "../ui";
import { getPayment } from "./paymentsApi";

type IconName = Parameters<typeof AdminIcon>[0]["name"];

const dialogPanel = "m-auto max-h-[90dvh] w-[min(52rem,94vw)] overflow-hidden rounded-3xl border border-line bg-panel p-0 text-[0.9rem] text-ink shadow-[0_28px_80px_#08092259] backdrop:bg-[#090b2699] backdrop:backdrop-blur-[4px] motion-safe:open:animate-enter";
const iconTile = "grid size-9 shrink-0 place-items-center rounded-xl bg-soft text-accent";
const sectionTitle = "text-[0.95rem] font-bold tracking-[-0.02em]";
const fieldLabel = "text-[0.74rem] font-medium text-muted";
const fieldValue = "mt-1 text-[0.9rem] leading-relaxed font-medium wrap-anywhere";
const statusLabel = cn(statusBadge, positiveTone);

function SectionHeading({ id, icon, title }: { id: string; icon: IconName; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className={iconTile}><AdminIcon name={icon} /></span>
      <h3 id={id} className={sectionTitle}>{title}</h3>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className={fieldLabel}>{label}</dt>
      <dd className={fieldValue}>{children}</dd>
    </div>
  );
}

function StatusValue({ value }: { value: string }) {
  return (
    <span className={statusLabel} style={statusTone(value)}>
      <span aria-hidden="true" className="size-[0.48rem] shrink-0 rounded-full bg-current" />{value}
    </span>
  );
}

export function PaymentDialog({ memberId, orderId, close }: { memberId: string; orderId: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const query = useQuery({
    queryKey: ["admin", "payment", memberId, orderId],
    queryFn: () => getPayment(memberId, orderId),
    gcTime: 0,
    refetchOnWindowFocus: false,
    retry: false,
  });

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  const payment = query.data;

  return (
    <dialog ref={dialog} className={cn(shell.modal, dialogPanel)} aria-labelledby="payment-title"
      onCancel={event => { event.preventDefault(); close(); }}>
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-4 sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-2xl bg-soft text-accent sm:size-11"><AdminIcon name="wallet" /></span>
            <h2 id="payment-title" className="text-[1.3rem] font-[720] tracking-[-0.04em]">Payment details</h2>
          </div>
          <button type="button" onClick={close} aria-label="Close payment details" className={dialogCloseButton}><AdminIcon name="close" /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-7 sm:py-6">
          {query.isPending && <p role="status" className="py-10 text-center text-muted">Loading payment…</p>}
          {query.isError && (
            <div role="alert" className={cn(alertBox, "flex flex-wrap items-center justify-between gap-3")}>
              <span>Couldn’t load this payment.</span>
              <button type="button" onClick={() => query.refetch()} className={softButton}>Try again</button>
            </div>
          )}
          {payment && (
            <div className="grid gap-5 md:grid-cols-2">
              <section aria-labelledby="payment-processing-heading" className={cn(dialogSection, "flex flex-col")}>
                <SectionHeading id="payment-processing-heading" icon="wallet" title="Payment" />
                <dl className="mt-4 grid gap-4">
                  <Detail label="Gateway">{payment.payment.gateway}</Detail>
                  <Detail label="Status"><StatusValue value={payment.payment.status} /></Detail>
                  <Detail label="Transaction"><code className="font-mono text-[0.84rem]">{payment.payment.tranId}</code></Detail>
                  <Detail label="Validation">{payment.payment.validationStatus ?? "Not validated"}</Detail>
                  {payment.payment.validatedAt && (
                    <Detail label="Validated"><time dateTime={payment.payment.validatedAt}>{new Date(payment.payment.validatedAt).toLocaleString()}</time></Detail>
                  )}
                  {payment.payment.validatedAmount !== null && (
                    <Detail label="Validated amount">{price(payment.payment.validatedAmount)} {payment.payment.validatedCurrency}</Detail>
                  )}
                  {payment.payment.lastCheckedAt && (
                    <Detail label="Last checked"><time dateTime={payment.payment.lastCheckedAt}>{new Date(payment.payment.lastCheckedAt).toLocaleString()}</time></Detail>
                  )}
                </dl>
              </section>
              <section aria-labelledby="payment-order-heading" className={cn(dialogSection, "flex flex-col")}>
                <SectionHeading id="payment-order-heading" icon="receipt" title="Order & buyer" />
                <dl className="mt-4 flex flex-1 flex-col gap-4">
                  <Detail label="Order"><code className="font-mono text-[0.84rem]">{payment.orderId}</code></Detail>
                  <Detail label="Buyer">{payment.buyerEmail}</Detail>
                  <Detail label="Order status"><StatusValue value={payment.orderStatus} /></Detail>
                  {payment.paidAt && (
                    <Detail label="Paid"><time dateTime={payment.paidAt}>{new Date(payment.paidAt).toLocaleString()}</time></Detail>
                  )}
                  <div className="mt-auto flex items-baseline justify-between gap-4 rounded-xl bg-soft px-3.5 py-2.5">
                    <dt className="font-semibold text-accent">Order total</dt>
                    <dd className="text-[1.05rem] font-bold text-accent tabular-nums">{price(payment.total)}</dd>
                  </div>
                </dl>
              </section>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
