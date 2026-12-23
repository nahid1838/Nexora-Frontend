"use client";

import { useState } from "react";
import { BadgeCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { SellerCard } from "./SellerCard";
import { SellerReport } from "./SellerReport";
import { useSellerReviews, type SellerReview } from "./useSellerReviews";

const calendar = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const initial = { productId: "", rating: "", page: 1 };
const field = "min-h-11 w-full rounded-xl border border-white/10 bg-[#0b0b0d] px-3 text-sm text-white outline-none focus:border-[#ff5258] focus:ring-3 focus:ring-red-400/15 [&>option]:bg-[#0b0b0d] [&>option]:text-white";

// Read-only card: identity, date, accessible stars and the full comment.
function ReviewCard({ review }: { review: SellerReview }) {
  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-2xl border border-white/10 bg-[#0b0b0d] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar name={review.reviewer} image={null} size={36}
            className="size-9 shrink-0 bg-[#39171e] font-bold text-[#ffb1b4]" />
          <div className="min-w-0">
            <p className="wrap-anywhere text-sm font-semibold">{review.reviewer}</p>
            <p className="wrap-anywhere text-xs text-[#b4b4be]">{review.product}</p>
          </div>
        </div>
        <time dateTime={review.createdAt} className="text-xs text-[#b4b4be]">
          {calendar.format(new Date(review.createdAt))}
        </time>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex gap-1" role="img" aria-label={review.rating + " out of 5 stars"}>
          {[1, 2, 3, 4, 5].map(value => (
            <Star key={value} aria-hidden size={16} fill="currentColor"
              className={value <= review.rating ? "text-[#ffcc75]" : "text-[#3b3b41]"} />
          ))}
        </span>
        <span className="flex items-center gap-1 text-xs text-[#b4b4be]">
          <BadgeCheck size={15} aria-hidden /> Verified purchase
        </span>
      </div>
      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[#e4e4e7]">{review.comment}</p>
    </li>
  );
}

export function SellerReviews({ memberId }: { memberId: string }) {
  const [filters, setFilters] = useState(initial);
  const query = useSellerReviews(memberId, filters);
  const rows = query.data?.reviews.data ?? [];
  const meta = query.data?.reviews.meta;
  const products = query.data?.products ?? [];
  const updating = query.isPlaceholderData;
  const filtered = Boolean(filters.productId || filters.rating);

  function update(changes: Partial<typeof initial>) {
    setFilters(current => ({ ...current, page: 1, ...changes }));
  }

  function reset() {
    setFilters(initial);
  }

  const empty = meta && meta.total > 0 ? (
    <div className="rounded-2xl border border-white/10 bg-[#0b0b0d] p-6 text-center">
      <p className="font-semibold">No reviews on this page</p>
      <Button className="mt-4" variant="secondary" onClick={() => update({ page: 1 })}>First page</Button>
    </div>
  ) : filtered ? (
    <div className="rounded-2xl border border-white/10 bg-[#0b0b0d] p-6 text-center">
      <p className="font-semibold">No reviews match these filters</p>
      <p className="mt-1 text-sm text-[#b4b4be]">Try another product or star rating.</p>
      <Button className="mt-4" variant="secondary" onClick={reset}>Clear filters</Button>
    </div>
  ) : (
    <div className="rounded-2xl border border-white/10 bg-[#0b0b0d] p-6 text-center">
      <p className="font-semibold">No reviews yet</p>
      <p className="mt-1 text-sm text-[#b4b4be]">Reviews from verified buyers appear here once they rate your product.</p>
    </div>
  );

  return (
    <SellerReport pending={query.isPending} error={query.isError} label="reviews" meta={meta}
      updating={updating} onRetry={() => query.refetch()} onPage={page => update({ page })}>
      <SellerCard className="flex flex-col gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">Customer reviews</h2>
            <p className="mt-1 text-xs text-[#b4b4be]">Read-only · Verified purchases only</p>
          </div>
          {meta && <span role="status" className="text-xs text-[#b4b4be]">
            {updating ? "Updating…" : meta.total + (meta.total === 1 ? " review" : " reviews")}
          </span>}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex min-w-48 flex-col gap-1">
            <label htmlFor="reviews-product" className="text-xs text-[#b4b4be]">Product</label>
            <select id="reviews-product" value={filters.productId} className={field}
              onChange={event => update({ productId: event.target.value })}>
              <option value="">All products</option>
              {products.map(product => <option key={product.id} value={product.id}>{product.title}</option>)}
            </select>
          </div>
          <div className="flex min-w-36 flex-col gap-1">
            <label htmlFor="reviews-rating" className="text-xs text-[#b4b4be]">Rating</label>
            <select id="reviews-rating" value={filters.rating} className={field}
              onChange={event => update({ rating: event.target.value })}>
              <option value="">All ratings</option>
              {[5, 4, 3, 2, 1].map(value => (
                <option key={value} value={String(value)}>{value} star{value === 1 ? "" : "s"}</option>
              ))}
            </select>
          </div>
          <Button variant="secondary" onClick={reset} disabled={!filtered}>Reset</Button>
        </div>

        {rows.length
          ? <ul className="grid gap-4 md:grid-cols-2">{rows.map(review => <ReviewCard key={review.id} review={review} />)}</ul>
          : empty}
      </SellerCard>
    </SellerReport>
  );
}
