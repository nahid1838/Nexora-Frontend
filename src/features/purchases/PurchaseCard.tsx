import Link from "next/link";
import { ArrowUpRight, FileArchive } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { price } from "@/components/marketplace/ProductCard";
import { DownloadButton } from "@/features/checkout/DownloadButton";
import { ReviewEditor } from "@/features/reviews/ReviewEditor";
import { paymentView, type Receipt } from "@/features/checkout/payment-status";

export type Purchase = Omit<Receipt, "canResume"> & {
  createdAt: string;
  transaction?: { reference: string; gateway: string; subtotal: number; discount: number };
};

const date = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short",
});

type Props = { memberId: string; order: Purchase; page: number };

export function PurchaseCard({ memberId, order, page }: Props) {
  const reduced = useReducedMotion();
  const { transaction, orderId } = order;
  const paid = paymentView(order) === "success";
  const details = "/dashboard/buyer/purchases/" + orderId + (page > 1 ? "?page=" + page : "");
  return (
    <motion.article initial={reduced ? false : { y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      transition={{ duration: .24 }} className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-xs font-semibold tracking-widest text-zinc-600 uppercase">Order ID</h2>
          <p className="mt-1 font-mono text-sm font-bold wrap-anywhere">{orderId}</p>
          <time dateTime={order.createdAt} className="text-xs text-zinc-600">{date.format(new Date(order.createdAt))} · Dhaka</time>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className="rounded-full bg-zinc-100 px-3 py-2">Order · {order.status}</span>
          <span className={paid ? "rounded-full bg-zinc-950 px-3 py-2 text-white" : "rounded-full bg-red-50 px-3 py-2 text-red-800"}>
            Payment · {order.paymentStatus}
          </span>
        </div>
      </header>
      <ul className="divide-y divide-zinc-100 px-5 sm:px-6">
        {order.items.map(item => (
          <li key={item.productId} className="flex flex-wrap items-center gap-3 py-5">
            <FileArchive aria-hidden className="size-10 shrink-0 rounded-xl bg-red-50 p-2.5 text-red-700" />
            <span className="min-w-0 flex-1 basis-32 font-semibold wrap-anywhere">{item.title}</span>
            <span className="text-sm font-semibold tabular-nums">{price(item.amount)}</span>
            {paid && <ReviewEditor memberId={memberId} productId={item.productId} title={item.title} />}
            {paid && <div className="w-full sm:w-auto">
              <DownloadButton memberId={memberId} orderId={orderId} productId={item.productId} title={item.title} />
            </div>}
          </li>
        ))}
      </ul>
      {transaction && (
        <dl className="space-y-3 border-t border-dashed border-zinc-300 p-5 text-sm sm:px-6">
          {[
            ["Transaction ID", transaction.reference],
            ["Gateway", transaction.gateway],
            ["Paid on", paid && order.paidAt ? date.format(new Date(order.paidAt)) + " · Dhaka" : "—"],
            ["Subtotal", price(transaction.subtotal)],
            ["Discount", price(transaction.discount)],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-wrap justify-between gap-2">
              <dt className="text-zinc-600">{label}</dt>
              <dd className="font-semibold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <footer className="flex flex-wrap items-center justify-between gap-3 bg-zinc-50 px-5 py-3 sm:px-6">
        <p className="text-sm">{paid ? "Total paid" : "Order total"} <strong className="ml-1 text-lg">{price(order.total)}</strong></p>
        <Link prefetch={false} href={transaction ? "/payment/pending?order=" + orderId : details}
          className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-red-700 hover:underline">
          {transaction ? paid ? "Open receipt" : "Check payment" : "Transaction details"} <ArrowUpRight aria-hidden size={16} />
        </Link>
      </footer>
    </motion.article>
  );
}
