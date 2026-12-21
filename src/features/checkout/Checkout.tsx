"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, CheckCircle2, ReceiptText, ShieldCheck } from "lucide-react";
import { price } from "@/components/marketplace/ProductCard";
import { ProductCover } from "@/components/marketplace/ProductPreview";
import { Button } from "@/components/ui/button";
import { browserApi } from "@/lib/api/browser";
import { ApiError, type ApiResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";

type Line = {
  id: string;
  name: string;
  thumbnail: string;
  seller: string;
  regular: number;
  discount: number;
  amount: number;
};

type Quote = {
  lines: Line[];
  subtotal: number;
  discount: number;
  total: number;
  fingerprint: string;
};

type Props = { memberId: string; productId?: string };

async function requestQuote({ memberId, productId }: Props, fingerprint?: string, signal?: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const selection = productId ? { productIds: [productId] } : { fromCart: true };
  const response = await browserApi.post<ApiResult<Quote>>("/checkout/quote",
    { ...selection, fingerprint }, { headers, signal });
  return response.data.data;
}

function CheckoutLine({ line }: { line: Line }) {
  return (
    <li className="flex flex-wrap items-center gap-4 py-5 last:pb-0">
      <div className="relative grid h-20 w-28 place-items-center overflow-hidden rounded-xl bg-zinc-900 text-white [&_img]:object-cover">
        <ProductCover src={line.thumbnail} sizes="112px" />
      </div>
      <div className="min-w-0 flex-1 basis-36 wrap-anywhere">
        <Link href={"/products/" + line.id} className="font-bold hover:underline">{line.name}</Link>
        <p className="mt-1 text-sm text-zinc-600">By {line.seller}</p>
        <p className="mt-2 text-xs text-zinc-600">1 digital license</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
        {!!line.discount && <del className="text-sm text-zinc-600">{price(line.regular)}</del>}
        <strong>{price(line.amount)}</strong>
      </div>
    </li>
  );
}

export function Checkout(props: Props) {
  const { memberId, productId } = props;
  const reduced = useReducedMotion();
  const [checking, setChecking] = useState(false);
  const [opening, setOpening] = useState(false);
  const [confirmed, setConfirmed] = useState("");
  const [warning, setWarning] = useState("");
  const [returnNotice, setReturnNotice] = useState("");
  const returnKey = ["stripe-return", memberId, productId ?? "cart"].join(":");

  useEffect(() => {
    let active = true;
    async function checkReturn() {
      const params = new URLSearchParams(window.location.search);
      // Stripe's back link has no query string. Remember the order in this tab only.
      const orderId = params.get("stripe") === "return"
        ? params.get("order") : sessionStorage.getItem(returnKey);
      if (!orderId || !/^[a-f0-9]{24}$/.test(orderId)) return;
      const headers = await memberHeaders(memberId);
      if (!active) return;
      await browserApi.post("/payments/reconcile", { orderId }, { headers, timeout: 30000 });
      if (!active) return;
      if (sessionStorage.getItem(returnKey) === orderId) sessionStorage.removeItem(returnKey);
      setReturnNotice("Checkout checked with Stripe. Returning here doesn’t confirm or cancel a payment.");
    }
    checkReturn().catch(() => {
      if (active) setReturnNotice("Couldn’t check this order with Stripe. Refresh before retrying payment.");
    });
    return () => { active = false; };
  }, [memberId, returnKey]);
  const query = useQuery({
    queryKey: ["checkout", memberId, productId ?? "cart"],
    queryFn: ({ signal }) => requestQuote(props, undefined, signal),
    retry: false, gcTime: 0, staleTime: 0,
    // Keep the displayed price stable until the Buyer explicitly rechecks it.
    refetchOnWindowFocus: false, refetchOnReconnect: false,
  });
  const quote = query.data;

  async function openStripe(current: Quote) {
    if (opening || confirmed !== current.fingerprint) return;
    setOpening(true);
    setWarning("");
    // Keep one attempt across reloads, lost responses and the Stripe cancel link.
    const storageKey = ["checkout", memberId, productId ?? "cart", current.fingerprint].join(":");
    try {
      const idempotencyKey = localStorage.getItem(storageKey) ?? crypto.randomUUID();
      localStorage.setItem(storageKey, idempotencyKey);
      const selection = productId ? { productIds: [productId] } : { fromCart: true };
      const headers = await memberHeaders(memberId);
      const response = await browserApi.post<ApiResult<{ orderId: string; status: string; url?: string }>>(
        "/payments/init", { ...selection, fingerprint: current.fingerprint, idempotencyKey },
        { headers, timeout: 30000 },
      );
      const { status, url } = response.data.data;
      if (status === "Failed" || status === "Cancelled") {
        localStorage.removeItem(storageKey);
        setConfirmed("");
        setWarning("The previous attempt ended. Review your total before trying again.");
        await query.refetch();
      } else if (status === "Pending" && url?.startsWith("https://checkout.stripe.com/")) {
        sessionStorage.setItem(returnKey, response.data.data.orderId);
        window.location.assign(url);
      } else {
        setWarning("This order cannot accept another payment.");
      }
    } catch (cause) {
      if (cause instanceof ApiError) {
        setWarning(cause.message);
        if (cause.code === "BELOW_MINIMUM") localStorage.removeItem(storageKey);
        if (cause.code === "QUOTE_CHANGED") {
          setConfirmed("");
          await query.refetch();
        }
      } else {
        setWarning("Couldn’t open Stripe. Allow browser storage and retry this checkout.");
      }
    } finally {
      setOpening(false);
    }
  }

  async function confirm(current: Quote) {
    setChecking(true);
    setConfirmed("");
    setWarning("");
    try {
      const checked = await requestQuote(props, current.fingerprint);
      setConfirmed(checked.fingerprint);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        setWarning(cause.message);
        await query.refetch();
      } else {
        setWarning("Couldn’t verify this total. Please try again.");
      }
    } finally {
      setChecking(false);
    }
  }

  return (
    <main className="min-h-[65vh] bg-[#f7f7f8] px-4 py-10 text-zinc-950 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link href={productId ? "/products/" + productId : "/cart"}
          className="inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline">
          <ArrowLeft size={17} />{productId ? "Back to product" : "Edit cart"}
        </Link>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Checkout</h1>
        {returnNotice && <p role="status" className="rounded-xl bg-white p-4 text-sm text-zinc-700">{returnNotice}</p>}
        {query.isPending ? (
          <p role="status" className="rounded-3xl bg-white p-6 motion-safe:animate-pulse">Calculating your total…</p>
        ) : query.isError || !quote ? (
          <div role="alert" className="space-y-4 rounded-3xl bg-white p-6">
            <p>{query.error instanceof ApiError ? query.error.message : "Couldn’t load checkout."}</p>
            <div className="flex flex-wrap items-center gap-5">
              <Button disabled={query.isFetching} onClick={() => query.refetch()}>Try again</Button>
              <Link href="/explore" className="font-semibold text-red-700">Explore products</Link>
            </div>
          </div>
        ) : (
          <motion.div initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <section className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="flex items-center gap-2 text-xl font-bold"><ReceiptText className="text-red-700" />
                Your items <span className="text-sm text-zinc-500">({quote.lines.length})</span>
              </h2>
              <ul className="divide-y divide-zinc-200">{quote.lines.map(line => <CheckoutLine key={line.id} line={line} />)}</ul>
            </section>
            <aside className="rounded-3xl bg-linear-to-br from-zinc-900 via-zinc-950 to-[#4b1018] p-6 text-white shadow-lg">
              <h2 className="text-xl font-bold">Order summary</h2>
              <dl className="my-6 space-y-4 text-sm tabular-nums [&_div]:flex [&_div]:flex-wrap [&_div]:justify-between [&_div]:gap-2">
                <div><dt>Subtotal</dt><dd>{price(quote.subtotal)}</dd></div>
                <div className="text-red-200"><dt>Discount</dt><dd>{quote.discount > 0 && "−"}{price(quote.discount)}</dd></div>
                <div className="border-t border-white/20 pt-5 text-lg font-bold"><dt>Total (BDT)</dt><dd>{price(quote.total)}</dd></div>
              </dl>
              {warning && <p role="alert" className="mb-4 rounded-xl bg-white/10 p-3 text-sm text-red-100">{warning}</p>}
              {confirmed === quote.fingerprint && (
                <p role="status" className="mb-4 flex items-center gap-2 text-sm"><CheckCircle2 size={18} />Total confirmed.</p>
              )}
              <Button disabled={checking || opening || query.isFetching} className="w-full"
                onClick={() => confirmed === quote.fingerprint ? openStripe(quote) : confirm(quote)}>
                <ShieldCheck />{opening ? "Opening Stripe…" : checking ? "Checking prices…" : confirmed === quote.fingerprint ? "Continue to Stripe" : "Confirm total"}
              </Button>
              <p className="mt-4 text-sm leading-relaxed text-zinc-300">Stripe test mode · Use test cards only. Orders complete after verification. Downloads are not enabled yet.</p>
            </aside>
          </motion.div>
        )}
      </div>
    </main>
  );
}
