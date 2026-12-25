import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { price } from "@/components/marketplace/ProductCard";
import { AdminIcon } from "../AdminIcon";
import { getOrder } from "./ordersApi";
import styles from "../users/users.module.css";
import local from "./orders.module.css";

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
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="order-title"
      onCancel={event => { event.preventDefault(); close(); }}>
      <div className={styles.heading}>
        <h2 id="order-title">Order details</h2>
        <button onClick={close} aria-label="Close order details"><AdminIcon name="close" /></button>
      </div>
      {query.isPending && <p role="status">Loading order…</p>}
      {query.isError && <p role="alert">Couldn’t load this order. <button onClick={() => query.refetch()}>Try again</button></p>}
      {order && (
        <>
          <dl className={styles.facts}>
            <div><dt>Order</dt><dd className={local.cell}>{order.id}</dd></div>
            <div><dt>Buyer</dt><dd className={local.cell}>{order.buyer.email}</dd></div>
            {order.buyer.name && <div><dt>Name</dt><dd>{order.buyer.name}</dd></div>}
            <div><dt>Account</dt><dd>{order.buyer.status ?? "No longer active"}</dd></div>
            <div><dt>Status</dt><dd>{order.status}</dd></div>
            <div><dt>Placed</dt><dd><time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleString()}</time></dd></div>
            {order.paidAt && <div><dt>Paid</dt><dd><time dateTime={order.paidAt}>{new Date(order.paidAt).toLocaleString()}</time></dd></div>}
            {order.retryOf && <div><dt>Retry of</dt><dd className={local.cell}>{order.retryOf}</dd></div>}
            <div><dt>Subtotal</dt><dd>{price(order.totals.subtotal)}</dd></div>
            <div><dt>Discount</dt><dd>{price(order.totals.discount)}</dd></div>
            <div><dt>Total</dt><dd>{price(order.totals.total)}</dd></div>
          </dl>
          <h3 className={local.section}>Payment</h3>
          <dl className={styles.facts}>
            <div><dt>Gateway</dt><dd>{order.payment.gateway}</dd></div>
            <div><dt>Transaction</dt><dd className={local.cell}>{order.payment.tranId}</dd></div>
            <div><dt>Status</dt><dd>{order.payment.status}</dd></div>
            <div><dt>Validation</dt><dd>{order.payment.validationStatus ?? "Not validated"}</dd></div>
            {order.payment.validatedAt && (
              <div><dt>Validated</dt><dd><time dateTime={order.payment.validatedAt}>{new Date(order.payment.validatedAt).toLocaleString()}</time></dd></div>
            )}
            {order.payment.validatedAmount !== null && (
              <div><dt>Validated amount</dt><dd>{price(order.payment.validatedAmount)} {order.payment.validatedCurrency}</dd></div>
            )}
            {order.payment.lastCheckedAt && (
              <div><dt>Last checked</dt><dd><time dateTime={order.payment.lastCheckedAt}>{new Date(order.payment.lastCheckedAt).toLocaleString()}</time></dd></div>
            )}
          </dl>
          <h3 className={local.section}>Items</h3>
          <ul className={local.items}>
            {order.items.map(item => (
              <li key={item.productId}>
                <strong>{item.title}</strong>
                <span>{item.quantity} × {price(item.paidAmount)} paid · {price(item.commission)} commission · {price(item.net)} net</span>
                <span>Regular {price(item.regular)} · Discount {price(item.discount)} · File v{item.fileVersion} · Seller {item.sellerId}</span>
                {item.lastDownloadedAt && <span>Last downloaded {new Date(item.lastDownloadedAt).toLocaleString()}</span>}
              </li>
            ))}
          </ul>
          <h3 className={local.section}>Activity</h3>
          <ol className={local.activity}>
            {order.activity.map(event => (
              <li key={event.at + event.type + event.source}>
                <time dateTime={event.at}>{new Date(event.at).toLocaleString()}</time>
                <span>{event.type} · {event.source}{event.reasonCode ? ` · ${event.reasonCode}` : ""}</span>
              </li>
            ))}
          </ol>
        </>
      )}
    </dialog>
  );
}
