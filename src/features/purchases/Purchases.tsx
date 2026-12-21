"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { browserApi } from "@/lib/api/browser";
import { ApiError, type ApiResult, type PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import { PurchaseCard, type Purchase } from "./PurchaseCard";

const root = "/dashboard/buyer/purchases";
const pageLink = (number: number) => number > 1 ? root + "?page=" + number : root;
type Props = { memberId: string; page: number; orderId?: string };

async function loadPurchases({ memberId, page, orderId }: Props, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  if (orderId) {
    const response = await browserApi.get<ApiResult<Purchase>>("/orders/" + orderId, { headers, signal });
    return { data: [response.data.data], meta: null };
  }
  const response = await browserApi.get<PaginatedResult<Purchase>>("/orders", {
    headers, signal, params: { page, pageSize: 5 },
  });
  return response.data;
}

export function Purchases(props: Props) {
  const { memberId, page, orderId } = props;
  const query = useQuery({
    queryKey: ["purchases", memberId, orderId ?? page],
    queryFn: ({ signal }) => loadPurchases(props, signal),
    retry: false, staleTime: 0, gcTime: 0,
  });
  const missing = query.error instanceof ApiError && query.error.status === 404;
  const meta = query.data?.meta;
  return (
    <>
      <header className="relative isolate overflow-hidden rounded-3xl bg-zinc-950 p-6 text-white sm:p-8">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_right,#8c1326,transparent_70%)]" />
        <ReceiptText aria-hidden className="absolute -right-4 -bottom-8 -z-10 size-44 rotate-12 text-white/10" />
        {orderId && <Link href={pageLink(page)} className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline">
          <ArrowLeft size={16} /> My purchases
        </Link>}
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{orderId ? "Transaction details" : "My purchases"}</h1>
        <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-200">
          {orderId ? "Review your order and payment information." : "Track your orders and download the files you purchased."}
        </p>
      </header>
      {query.isPending ? (
        <div role="status" className="rounded-3xl bg-white p-6 motion-safe:animate-pulse">Loading purchases…</div>
      ) : query.isError ? (
        <div role="alert" className="space-y-4 rounded-3xl bg-white p-6">
          <p>{missing ? "This order is unavailable." : "Couldn’t load your purchases."}</p>
          {missing ? <Button asChild><Link href={root}>My purchases</Link></Button>
            : <Button onClick={() => query.refetch()}>Try again</Button>}
        </div>
      ) : !query.data.data.length ? (
        <section className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-8 text-center">
          <h2 className="text-xl font-bold">{meta?.total ? "No orders on this page" : "No purchases yet"}</h2>
          <Button asChild><Link href={meta?.total ? root : "/explore"}>{meta?.total ? "First page" : "Explore products"}</Link></Button>
        </section>
      ) : (
        <div className="space-y-5">
          {query.data.data.map(order => <PurchaseCard key={order.orderId} order={order} memberId={memberId} page={page} />)}
          {meta && meta.totalPages > 1 && (
            <nav aria-label="Purchase pages" className="flex flex-wrap items-center justify-center gap-4">
              {page > 1 && <Button asChild variant="secondary"><Link href={pageLink(page - 1)}><ArrowLeft /> Previous</Link></Button>}
              <span aria-current="page" className="text-sm font-semibold">Page {page} of {meta.totalPages}</span>
              {page < meta.totalPages && <Button asChild variant="secondary"><Link href={pageLink(page + 1)}>Next <ArrowRight /></Link></Button>}
            </nav>
          )}
        </div>
      )}
    </>
  );
}
