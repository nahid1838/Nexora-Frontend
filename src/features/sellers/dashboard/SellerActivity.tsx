import Link from "next/link";
import { Star, Trophy } from "lucide-react";
import { price } from "@/components/marketplace/ProductCard";
import { productsPath } from "../products/api";
import { SellerCard } from "./SellerCard";
import type { Analytics } from "./useSellerOverview";

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const muted = "text-sm text-[#b4b4be]";

export function RecentSales({ sales }: { sales: Analytics["recentSales"] }) {
  return (
    <section className="border-t border-white/10 pt-5">
      <h2 className="mb-3 font-semibold">Recent sales</h2>
      {!sales.length && <p className={muted}>Verified sales will appear here.</p>}
      <ul className="divide-y divide-white/10">
        {sales.map((sale, index) => (
          <li key={index} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
            <div className="min-w-0 flex-1 basis-28">
              <p className="truncate font-medium" title={sale.title}>{sale.title}</p>
              <time dateTime={sale.paidAt} className="text-xs text-[#b4b4be]">{date.format(new Date(sale.paidAt))}</time>
            </div>
            <strong className="wrap-anywhere">{price(sale.gross)}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProductPerformance({ products }: { products: Analytics["bestSellers"] }) {
  const maxUnits = products[0]?.units ?? 1;
  return (
    <SellerCard className="md:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold"><Trophy size={19} className="text-[#ff858a]" /> Best sellers</h2>
        <Link href={productsPath} className="text-sm font-semibold text-[#ff858a] hover:underline">View products</Link>
      </div>
      <p className="mt-1 mb-5 text-xs text-[#b4b4be]">Top five by units sold · All time</p>
      {!products.length && <p className={muted}>Your first paid order will start the product rankings.</p>}
      <ol className="space-y-5">
        {products.map((product, index) => (
          <li key={product.productId}>
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <strong className="wrap-anywhere"><span className="mr-2 text-[#ff858a]">{index + 1}.</span>{product.title}</strong>
              <span>{product.units} sold · {price(product.gross)} gross</span>
            </div>
            <div aria-hidden className="my-2 h-1.5 rounded-full bg-white/10">
              <div className="h-full rounded-full bg-[#ff5258]" style={{ width: product.units / maxUnits * 100 + "%" }} />
            </div>
            <div className="flex flex-wrap justify-between gap-2 text-xs text-[#b4b4be]">
              <span>{product.averageRating === null ? "No reviews yet" : product.averageRating.toFixed(1) + " / 5 · " + product.reviewCount + " ratings"}</span>
              <span>{price(product.net)} net</span>
            </div>
          </li>
        ))}
      </ol>
    </SellerCard>
  );
}

export function RecentReviews({ stats }: { stats: Analytics }) {
  return (
    <SellerCard className="md:col-span-2 xl:col-span-1">
      <h2 className="font-semibold">Recent reviews</h2>
      {stats.averageRating === null ? <p className="mt-4 text-sm text-[#b4b4be]">No reviews yet.</p> : (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-[#b4b4be]">
          <Star size={18} className="fill-[#ffcc75] text-[#ffcc75]" />
          <strong className="text-2xl text-white">{stats.averageRating.toFixed(1)} / 5</strong>
          Average · {stats.reviewCount} ratings
        </p>
      )}
      <ul className="mt-2 divide-y divide-white/10">
        {stats.recentReviews.map((review, index) => (
          <li key={index} className="py-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
              <span className="text-[#ffcc75]">{review.rating} / 5 stars</span>
              <time dateTime={review.createdAt} className="text-[#b4b4be]">{date.format(new Date(review.createdAt))}</time>
            </div>
            <p className="mt-2 truncate font-semibold" title={review.title}>{review.title}</p>
            <p className="mt-1 line-clamp-2 wrap-anywhere text-zinc-300">{review.comment}</p>
          </li>
        ))}
      </ul>
    </SellerCard>
  );
}
