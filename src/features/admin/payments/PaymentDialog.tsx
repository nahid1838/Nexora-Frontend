import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { price } from "@/components/marketplace/ProductCard";
import { AdminIcon } from "../AdminIcon";
import { getPayment } from "./paymentsApi";
import styles from "../users/users.module.css";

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
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="payment-title"
      onCancel={event => { event.preventDefault(); close(); }}>
      <div className={styles.heading}>
        <h2 id="payment-title">Payment details</h2>
        <button onClick={close} aria-label="Close payment details"><AdminIcon name="close" /></button>
      </div>
      {query.isPending && <p role="status">Loading payment…</p>}
      {query.isError && <p role="alert">Couldn’t load this payment. <button onClick={() => query.refetch()}>Try again</button></p>}
      {payment && (
        <dl className={styles.facts}>
          <div><dt>Transaction</dt><dd style={{ overflowWrap: "anywhere" }}>{payment.payment.tranId}</dd></div>
          <div><dt>Order</dt><dd style={{ overflowWrap: "anywhere" }}>{payment.orderId}</dd></div>
          <div><dt>Gateway</dt><dd>{payment.payment.gateway}</dd></div>
          <div><dt>Status</dt><dd>{payment.payment.status}</dd></div>
          <div><dt>Order status</dt><dd>{payment.orderStatus}</dd></div>
          <div><dt>Buyer</dt><dd style={{ overflowWrap: "anywhere" }}>{payment.buyerEmail}</dd></div>
          <div><dt>Validation</dt><dd>{payment.payment.validationStatus ?? "Not validated"}</dd></div>
          {payment.payment.validatedAt && (
            <div><dt>Validated</dt><dd><time dateTime={payment.payment.validatedAt}>{new Date(payment.payment.validatedAt).toLocaleString()}</time></dd></div>
          )}
          {payment.payment.validatedAmount !== null && (
            <div><dt>Validated amount</dt><dd>{price(payment.payment.validatedAmount)} {payment.payment.validatedCurrency}</dd></div>
          )}
          {payment.payment.lastCheckedAt && (
            <div><dt>Last checked</dt><dd><time dateTime={payment.payment.lastCheckedAt}>{new Date(payment.payment.lastCheckedAt).toLocaleString()}</time></dd></div>
          )}
          <div><dt>Order total</dt><dd>{price(payment.total)}</dd></div>
          {payment.paidAt && (
            <div><dt>Paid</dt><dd><time dateTime={payment.paidAt}>{new Date(payment.paidAt).toLocaleString()}</time></dd></div>
          )}
        </dl>
      )}
    </dialog>
  );
}
