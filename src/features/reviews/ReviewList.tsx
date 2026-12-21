"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, Star } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { browserApi } from "@/lib/api/browser";
import type { PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import { ReviewEditor, type Review } from "./ReviewEditor";

type Props = { memberId: string } | { productId: string };
type Row = Review & { reviewer?: string; productId?: string; updatedAt?: string };

export function ReviewList(props: Props) {
  const [page, setPage] = useState(1);
  const reduced = useReducedMotion();
  const memberId = "memberId" in props ? props.memberId : undefined;
  const path = "productId" in props ? "/products/" + props.productId + "/reviews" : "/reviews/me";
  const query = useQuery({
    queryKey: ["reviews", path, memberId, page],
    queryFn: async ({ signal }) => {
      const headers = memberId ? await memberHeaders(memberId) : {};
      const result = await browserApi.get<PaginatedResult<Row>>(path, { headers, signal, params: { page, pageSize: 6 } });
      return result.data;
    },
    retry: false, gcTime: 0, staleTime: 0,
  });
  const rows = query.data?.data ?? [];
  const pages = query.data?.meta.totalPages ?? 0;

  return (
    <section className="mt-8 space-y-5" aria-label={memberId ? "My reviews" : "Customer reviews"}>
      {!memberId && <h2 className="text-2xl font-bold tracking-tight">Customer reviews</h2>}
      {query.isPending ? <p role="status" className="rounded-3xl bg-white p-6 motion-safe:animate-pulse">Loading reviews…</p>
        : query.isError ? <div role="alert" className="flex flex-wrap items-center gap-4">
          Couldn’t load reviews. <Button onClick={() => query.refetch()}>Try again</Button>
        </div>
        : !rows.length ? (
          <div className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
            <p>{page > 1 ? "No reviews on this page." : memberId ? "Review a product you’ve purchased to get started." : "No verified reviews yet."}</p>
            {memberId && page === 1 && <Button asChild><Link href="/dashboard/buyer/purchases">My purchases</Link></Button>}
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {rows.map(row => (
              <motion.li key={row.id} initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                className="flex min-w-0 flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex gap-1" role="img" aria-label={row.rating + " out of 5 stars"}>
                    {[1, 2, 3, 4, 5].map(n => <Star key={n} aria-hidden size={17} fill="currentColor"
                      className={n <= row.rating ? "text-red-700" : "text-zinc-200"} />)}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-medium text-zinc-600">
                    <BadgeCheck size={16} aria-hidden /> Verified purchase
                  </span>
                </div>
                <h3 className="font-bold wrap-anywhere">{memberId ? row.product : row.reviewer}</h3>
                <p className="flex-1 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-zinc-700">{row.comment}</p>
                {memberId && row.productId && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                    {row.updatedAt && <time className="text-xs text-zinc-600" dateTime={row.updatedAt}>
                      {new Date(row.updatedAt).toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" })}
                    </time>}
                    <ReviewEditor memberId={memberId} productId={row.productId} title={row.product} editing />
                  </div>
                )}
              </motion.li>
            ))}
          </ul>
        )}
      {!query.isError && !query.isPending && (page > 1 || pages > 1) &&
        <nav aria-label="Review pages" className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span aria-live="polite">Page {page}</span>
          <Button disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
        </nav>}
    </section>
  );
}
