import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Download, FileArchive, ReceiptText, Star, Wallet } from "lucide-react";
import { DownloadButton } from "@/features/checkout/DownloadButton";
import { price } from "@/components/marketplace/ProductCard";

export type Activity = {
  purchaseCount: number;
  totalSpent: number;
  downloadableItems: number;
  reviewCount: number;
  purchases: { orderId: string; title: string; total: number; paidAt: string; itemCount: number }[];
  downloads: { orderId: string; productId: string; title: string; accessedAt: string }[];
};

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const panel = "min-w-0 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm";
const empty = "mt-5 rounded-2xl bg-zinc-50 p-5 text-sm leading-6 text-zinc-600";

export function BuyerActivity({ activity, memberId }: { activity: Activity; memberId: string }) {
  const reduced = useReducedMotion();
  const stats = [
    { label: "Total purchases", value: activity.purchaseCount, icon: ReceiptText },
    { label: "Total spent", value: price(activity.totalSpent), icon: Wallet },
    { label: "Downloadable items", value: activity.downloadableItems, icon: FileArchive },
    { label: "My reviews", value: activity.reviewCount, icon: Star },
  ];

  return (
    <section aria-label="Purchase overview" className="space-y-5">
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }, index) => (
          <motion.div key={label} className={panel}
            initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .28, delay: index * .05 }}>
            <dt className="flex items-center gap-3 text-sm font-semibold text-zinc-700">
              <Icon aria-hidden className="size-10 shrink-0 rounded-xl bg-red-50 p-2.5 text-red-700" />
              {label}
            </dt>
            <dd className="mt-4 text-3xl font-bold tracking-tight wrap-anywhere tabular-nums">{value}</dd>
          </motion.div>
        ))}
      </dl>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className={panel}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold tracking-tight">Recent purchases</h2>
            <Link className="flex min-h-11 items-center gap-1 text-sm font-bold text-red-700 hover:underline"
              href="/dashboard/buyer/purchases">View all <ArrowUpRight aria-hidden size={16} /></Link>
          </div>
          {!activity.purchases.length && <p className={empty}>
            Your paid orders will appear here. <Link href="/explore" className="font-semibold text-red-700 underline">Explore products</Link>
          </p>}
          <ul className="mt-3 divide-y divide-zinc-100">
            {activity.purchases.map(order => (
              <li key={order.orderId}>
                <Link href={"/dashboard/buyer/purchases/" + order.orderId} prefetch={false}
                  className="group flex flex-wrap items-center justify-between gap-3 rounded-xl py-4 focus-visible:outline-2 focus-visible:outline-red-700">
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="font-semibold wrap-anywhere group-hover:text-red-700">{order.title}
                      {order.itemCount > 1 && <span className="text-sm text-zinc-600"> + {order.itemCount - 1} more</span>}
                    </p>
                    <time dateTime={order.paidAt} className="text-xs text-zinc-600">{date.format(new Date(order.paidAt))}</time>
                  </div>
                  <div>
                    <p className="font-bold tabular-nums sm:text-right">{price(order.total)}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 group-hover:underline">
                      Receipt &amp; downloads <ArrowUpRight aria-hidden size={15} />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={panel}>
          <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <Download size={19} aria-hidden className="text-red-700" /> Recent downloads
          </h2>
          {!activity.downloads.length && <p className={empty}>
            Open a paid receipt and select Download ZIP. Recently accessed files will appear here.
          </p>}
          <ul className="mt-3 divide-y divide-zinc-100">
            {activity.downloads.map(item => (
              <li key={item.productId} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="min-w-0 flex-1 basis-40">
                  <p className="font-semibold wrap-anywhere">{item.title}</p>
                  <p className="mt-1 text-xs text-zinc-600">Accessed <time dateTime={item.accessedAt}>{date.format(new Date(item.accessedAt))}</time></p>
                </div>
                <div className="w-full sm:w-auto">
                  <DownloadButton memberId={memberId} orderId={item.orderId} productId={item.productId} title={item.title} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
