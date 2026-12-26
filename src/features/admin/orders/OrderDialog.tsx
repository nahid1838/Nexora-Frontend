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
import { getOrder } from "./ordersApi";

type IconName = Parameters<typeof AdminIcon>[0]["name"];

const dialogPanel = "m-auto max-h-[90dvh] w-[min(60rem,94vw)] overflow-hidden rounded-3xl border border-line bg-panel p-0 text-[0.9rem] text-ink shadow-[0_28px_80px_#08092259] backdrop:bg-[#090b2699] backdrop:backdrop-blur-[4px] motion-safe:open:animate-enter";
const iconTile = "grid size-9 shrink-0 place-items-center rounded-xl bg-soft text-accent";
const sectionTitle = "text-[0.95rem] font-bold tracking-[-0.02em]";
const fieldLabel = "text-[0.74rem] font-medium text-muted";
const fieldValue = "mt-1 text-[0.9rem] leading-relaxed font-medium wrap-anywhere";
const amountRow = "flex items-baseline justify-between gap-4";
const statusLabel = cn(statusBadge, positiveTone);

function SectionHeading({ id, icon, title, children }: { id: string; icon: IconName; title: string; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className={iconTile}><AdminIcon name={icon} /></span>
      <h3 id={id} className={sectionTitle}>{title}</h3>
      {children}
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

function OrderStatus({ value }: { value: string }) {
  return (
    <span className={statusLabel} style={statusTone(value)}>
      <span aria-hidden="true" className="size-[0.48rem] shrink-0 rounded-full bg-current" />{value}
    </span>
  );
}

export function OrderDialog({ memberId, orderId, close }: { memberId: string; orderId: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const query = useQuery({
    queryKey: ["admin", "order", memberId, orderId],
    queryFn: () => getOrder(memberId, orderId),
    gcTime: 0,
    refetchOnWindowFocus: false,
    retry: false,
  });

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  const order = query.data;

  return (
    <dialog ref={dialog} className={cn(shell.modal, dialogPanel)} aria-labelledby="order-title"
      onCancel={event => { event.preventDefault(); close(); }}>
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-4 sm:px-7 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-2xl bg-soft text-accent sm:size-11"><AdminIcon name="receipt" /></span>
            <h2 id="order-title" className="text-[1.3rem] font-[720] tracking-[-0.04em]">Order details</h2>
          </div>
          <button type="button" onClick={close} aria-label="Close order details" className={dialogCloseButton}><AdminIcon name="close" /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-7 sm:py-6">
          {query.isPending && <p role="status" className="py-10 text-center text-muted">Loading order…</p>}
          {query.isError && (
            <div role="alert" className={cn(alertBox, "flex flex-wrap items-center justify-between gap-3")}>
              <span>Couldn’t load this order.</span>
              <button type="button" onClick={() => query.refetch()} className={softButton}>Try again</button>
            </div>
          )}
          {order && (
            <div className="grid gap-5">
              <div className="grid gap-5 lg:grid-cols-2">
                <section aria-labelledby="order-overview-heading" className={dialogSection}>
                  <SectionHeading id="order-overview-heading" icon="receipt" title="Order overview" />
                  <dl className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                    <Detail label="Order" className="sm:col-span-2"><code className="font-mono text-[0.84rem]">{order.id}</code></Detail>
                    <Detail label="Buyer">{order.buyer.email}</Detail>
                    {order.buyer.name && <Detail label="Name">{order.buyer.name}</Detail>}
                    <Detail label="Account">{order.buyer.status ?? "No longer active"}</Detail>
                    <Detail label="Status"><OrderStatus value={order.status} /></Detail>
                    <Detail label="Placed"><time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleString()}</time></Detail>
                    {order.paidAt && (
                      <Detail label="Paid"><time dateTime={order.paidAt}>{new Date(order.paidAt).toLocaleString()}</time></Detail>
                    )}
                    {order.retryOf && (
                      <Detail label="Retry of" className="sm:col-span-2"><code className="font-mono text-[0.84rem]">{order.retryOf}</code></Detail>
                    )}
                  </dl>
                  <div className="mt-5 border-t border-line pt-4">
                    <dl className="grid gap-2">
                      <div className={amountRow}>
                        <dt className="text-muted">Subtotal</dt>
                        <dd className="font-medium tabular-nums">{price(order.totals.subtotal)}</dd>
                      </div>
                      <div className={amountRow}>
                        <dt className="text-muted">Discount</dt>
                        <dd className="font-medium tabular-nums">{price(order.totals.discount)}</dd>
                      </div>
                      <div className="mt-1 flex items-baseline justify-between gap-4 rounded-xl bg-soft px-3.5 py-2.5">
                        <dt className="font-semibold text-accent">Total</dt>
                        <dd className="text-[1.05rem] font-bold text-accent tabular-nums">{price(order.totals.total)}</dd>
                      </div>
                    </dl>
                  </div>
                </section>
                <section aria-labelledby="order-payment-heading" className={dialogSection}>
                  <SectionHeading id="order-payment-heading" icon="wallet" title="Payment" />
                  <dl className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2">
                    <Detail label="Gateway">{order.payment.gateway}</Detail>
                    <Detail label="Transaction" className="sm:col-span-2"><code className="font-mono text-[0.84rem]">{order.payment.tranId}</code></Detail>
                    <Detail label="Status"><OrderStatus value={order.payment.status} /></Detail>
                    <Detail label="Validation">{order.payment.validationStatus ?? "Not validated"}</Detail>
                    {order.payment.validatedAt && (
                      <Detail label="Validated"><time dateTime={order.payment.validatedAt}>{new Date(order.payment.validatedAt).toLocaleString()}</time></Detail>
                    )}
                    {order.payment.validatedAmount !== null && (
                      <Detail label="Validated amount">{price(order.payment.validatedAmount)} {order.payment.validatedCurrency}</Detail>
                    )}
                    {order.payment.lastCheckedAt && (
                      <Detail label="Last checked"><time dateTime={order.payment.lastCheckedAt}>{new Date(order.payment.lastCheckedAt).toLocaleString()}</time></Detail>
                    )}
                  </dl>
                </section>
              </div>
              <section aria-labelledby="order-items-heading" className={dialogSection}>
                <SectionHeading id="order-items-heading" icon="box" title="Items">
                  <span className="ml-auto rounded-full bg-soft px-2.5 py-1 text-[0.74rem] font-semibold text-accent">
                    {order.items.length} {order.items.length === 1 ? "item" : "items"}
                  </span>
                </SectionHeading>
                <ul className="mt-4 grid gap-3">
                  {order.items.map(item => (
                    <li key={item.productId} className="rounded-xl border border-line bg-panel px-3.5 py-3">
                      <strong className="block text-[0.93rem] font-semibold wrap-anywhere">{item.title}</strong>
                      <span className="mt-1.5 block text-[0.83rem] leading-relaxed text-muted wrap-anywhere tabular-nums">{item.quantity} × {price(item.paidAmount)} paid · {price(item.commission)} commission · {price(item.net)} net</span>
                      <span className="mt-0.5 block text-[0.83rem] leading-relaxed text-muted wrap-anywhere tabular-nums">Regular {price(item.regular)} · Discount {price(item.discount)} · File v{item.fileVersion} · Seller {item.sellerId}</span>
                      {item.lastDownloadedAt && <span className="mt-1 block text-[0.83rem] leading-relaxed text-muted wrap-anywhere">Last downloaded {new Date(item.lastDownloadedAt).toLocaleString()}</span>}
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="order-activity-heading" className={dialogSection}>
                <SectionHeading id="order-activity-heading" icon="clock" title="Activity" />
                <ol className="mt-4">
                  {order.activity.map(event => (
                    <li key={event.at + event.type + event.source} className="group flex gap-3">
                      <span aria-hidden="true" className="flex w-2 shrink-0 flex-col items-center">
                        <span className="mt-[0.34rem] size-2 shrink-0 rounded-full bg-accent shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_18%,transparent)]" />
                        <span className="mt-1 w-px flex-1 bg-line group-last:hidden" />
                      </span>
                      <div className="min-w-0 flex-1 pb-4 group-last:pb-0">
                        <time dateTime={event.at} className="block text-[0.84rem] leading-relaxed font-semibold tabular-nums">{new Date(event.at).toLocaleString()}</time>
                        <span className="mt-0.5 block text-[0.83rem] leading-relaxed text-muted wrap-anywhere">{event.type} · {event.source}{event.reasonCode ? ` · ${event.reasonCode}` : ""}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
