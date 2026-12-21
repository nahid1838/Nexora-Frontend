"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Clock3, LockKeyhole, RefreshCw, ShieldAlert, X, Ban, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { price } from "@/components/marketplace/ProductCard";
import { browserApi } from "@/lib/api/browser";
import { ApiError, type ApiResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import { cartKey } from "@/features/cart/api";
import { paymentView, type Receipt } from "./payment-status";
import { DownloadButton } from "./DownloadButton";

const views = {
  success: { icon: Check, title: "Payment successful", text: "Your files are ready. Download each ZIP below or bookmark this receipt for later." },
  pending: { icon: Clock3, title: "Verifying payment", text: "We’re waiting for confirmation from Stripe. Please don’t pay again." },
  open: { icon: CreditCard, title: "Checkout still open", text: "You left Stripe before completing payment. You can return to the same checkout." },
  failed: { icon: X, title: "Payment failed", text: "This attempt ended without a completed payment. Review your selection before trying again." },
  cancelled: { icon: Ban, title: "Checkout cancelled", text: "This checkout closed without payment. You can start a new one when you’re ready." },
  review: { icon: ShieldAlert, title: "Payment under review", text: "We need to check this payment. Please keep your order reference and avoid paying again." },
};

type Props = { orderId: string; memberId: string };

async function readReceipt({ memberId, orderId }: Props, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const read = async () => {
    const response = await browserApi.get<ApiResult<Receipt>>("/orders/" + orderId, { headers, signal });
    return response.data.data;
  };
  const saved = await read();
  if (saved.status !== "Pending") return saved;
  try {
    await browserApi.post("/payments/reconcile", { orderId }, { headers, signal, timeout: 30000 });
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 503) throw error;
    // Never offer an old resume link when Stripe couldn't verify it.
    return { ...saved, canResume: false };
  }
  return read();
}

export function PaymentResult({ memberId, orderId }: Props) {
  const reduced = useReducedMotion();
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ["receipt", memberId, orderId],
    queryFn: ({ signal }) => readReceipt({ memberId, orderId }, signal),
    retry: false, gcTime: 0, refetchOnWindowFocus: false,
    refetchInterval: ({ state }) => state.data && !state.error && state.dataUpdateCount < 5
      && paymentView(state.data) === "pending" ? 6000 : false,
  });
  const order = query.data;
  const view = order && paymentView(order);
  useEffect(() => {
    if (!view) return;
    const path = view === "open" || view === "review" ? "pending" : view;
    window.history.replaceState(null, "", "/payment/" + path + "?order=" + orderId);
    if (view === "success") void cache.invalidateQueries({ queryKey: cartKey(memberId) });
  }, [view, orderId, memberId, cache]);

  const resume = useMutation({
    mutationFn: async () => {
      const headers = await memberHeaders(memberId);
      const response = await browserApi.post<ApiResult<{ url: string }>>("/orders/" + orderId + "/resume", {}, { headers });
      const { url } = response.data.data;
      if (!url.startsWith("https://checkout.stripe.com/")) throw new Error("Invalid checkout link");
      window.location.assign(url);
    },
    onError: () => { void query.refetch(); },
  });

  const background = "min-h-[68vh] bg-[#f7f7f8] px-4 py-12 text-zinc-950 sm:py-20";
  if (query.isError || !order || !view) {
    const missing = query.error instanceof ApiError && query.error.status === 404;
    return (
      <main className={background}>
        <section className="mx-auto max-w-lg rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
          <h1 role="status" className="mb-5 text-xl font-bold">
            {query.isPending ? "Checking your payment…" : missing ? "Order unavailable" : "Couldn’t verify your order"}
          </h1>
          {query.isPending ? <div className="mx-auto h-1 w-24 rounded bg-red-600 motion-safe:animate-pulse" /> :
            missing ? <Button asChild><Link href="/explore">Explore products</Link></Button> :
              <Button onClick={() => query.refetch()}>Try again</Button>}
        </section>
      </main>
    );
  }

  const { title, text, icon: Icon } = views[view];
  const retry = view === "failed" || view === "cancelled";
  const single = order.items.length === 1 ? order.items[0] : undefined;
  return (
    <main className={background}>
      <motion.article initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-xl overflow-hidden rounded-[28px] border border-zinc-200 bg-white shadow-xl shadow-zinc-950/5">
        <header className="bg-[#0b0b0d] bg-[radial-gradient(ellipse_at_top,#57151d,transparent_70%)] px-5 py-9 text-center text-white">
          <motion.div key={view} initial={reduced ? false : { scale: 0.8 }} animate={{ scale: 1 }}
            className="mx-auto mb-6 grid size-16 place-items-center rounded-full bg-[#d91c22] ring-8 ring-white/5">
            <Icon size={32} aria-hidden />
          </motion.div>
          <p className="mb-2 text-xs font-semibold tracking-[.18em] text-red-200 uppercase">Nexora · Test mode</p>
          <h1 aria-live="polite" className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-zinc-300">{text}</p>
        </header>
        <div className="space-y-5 p-5 sm:p-8">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <h2 className="font-semibold">Order reference</h2>
            <span className="font-mono text-zinc-600">{orderId}</span>
          </div>
          <ul className="divide-y divide-zinc-100 border-y border-dashed border-zinc-300">
            {order.items.map(item => (
              <li key={item.productId} className="flex flex-wrap justify-between gap-3 py-4 text-sm">
                <span className="min-w-0 flex-1 basis-40 wrap-anywhere">{item.title}</span>
                <strong>{price(item.amount)}</strong>
                {view === "success" && (
                  <DownloadButton memberId={memberId} orderId={orderId} productId={item.productId} title={item.title} />
                )}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
            <span>{view === "success" ? "Total paid" : "Order total"}</span>
            <span className="text-xl">{price(order.total)}</span>
          </div>
          {view === "success" && order.paidAt && <p className="flex items-center gap-2 text-sm text-zinc-600">
            <LockKeyhole size={16} aria-hidden /> Verified {new Date(order.paidAt).toLocaleString("en-GB")}
          </p>}
          {resume.isError && view === "open" && <p role="alert">Couldn’t reopen Stripe. Check the status again.</p>}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {view === "open" && <Button disabled={resume.isPending || query.isFetching} onClick={() => resume.mutate()}>
              {resume.isPending ? "Opening Stripe…" : "Resume checkout"} <ArrowRight />
            </Button>}
            {retry && <Button asChild><Link href={single ? "/purchase/buy/" + single.productId : "/cart"}>
              {single ? "Review product" : "Review cart"} <ArrowRight />
            </Link></Button>}
            {view === "success" && <Button asChild><Link href="/dashboard/buyer">Buyer dashboard <ArrowRight /></Link></Button>}
            {view === "review" && <Button asChild><Link href="/contact">Contact support</Link></Button>}
            {(view === "pending" || view === "open" || view === "review") &&
              <Button variant="secondary" disabled={query.isFetching || resume.isPending} onClick={() => query.refetch()}>
                <RefreshCw className={query.isFetching ? "motion-safe:animate-spin" : ""} /> Check status
              </Button>}
            <Button asChild variant="secondary"><Link href="/explore">Explore products</Link></Button>
          </div>
        </div>
      </motion.article>
    </main>
  );
}
