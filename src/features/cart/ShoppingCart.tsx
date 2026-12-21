"use client";

import Link from "next/link";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ShoppingBag, Trash2 } from "lucide-react";
import { ProductCover } from "@/components/marketplace/ProductPreview";
import { price } from "@/components/marketplace/ProductCard";
import { Button } from "@/components/ui/button";
import { cartKey, changeCart, loadCart, type CartItem } from "./api";

const panel = "rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6";

function CartRow({ item, remove, busy }: { item: CartItem; remove: () => void; busy: boolean }) {
  const reduced = useReducedMotion();
  const product = item.product;
  return (
    <motion.li initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: .22 }} className="flex min-w-0 flex-wrap items-center gap-4 border-b border-zinc-200 py-5 first:pt-0 last:border-0 last:pb-0">
      <div className="relative grid h-24 w-36 place-items-center overflow-hidden rounded-2xl bg-zinc-900 text-white [&_img]:object-cover">
        {product ? <ProductCover src={product.thumbnail} sizes="144px" /> : <ShoppingBag />}
      </div>
      <div className="min-w-0 flex-1 basis-44 space-y-1 wrap-anywhere">
        {product ? (
          <>
            <span className="text-xs font-semibold text-red-700">{product.category}</span>
            <h2 className="text-lg font-bold"><Link href={"/products/" + item.id} className="hover:underline">{product.name}</Link></h2>
            <p className="text-sm text-zinc-600">By {product.seller}</p>
          </>
        ) : <h2 className="font-bold">Unavailable product</h2>}
        {item.status !== "available" && <p className="text-sm font-medium text-red-700">
          {item.status === "owned" ? "You already own this license." : "This listing is no longer available."}
        </p>}
      </div>
      <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:flex-col sm:items-end">
        {product && item.status === "available" && (
          <p className="font-bold">{product.regular > product.effectivePrice &&
            <del className="mr-2 text-sm font-normal text-zinc-500">{price(product.regular)}</del>}{price(product.effectivePrice)}</p>
        )}
        <button type="button" disabled={busy} onClick={remove} aria-label={"Remove " + (product?.name ?? "unavailable product")}
          className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-red-700 hover:underline disabled:opacity-50">
          <Trash2 size={16} />Remove
        </button>
      </div>
    </motion.li>
  );
}

export function ShoppingCart({ memberId }: { memberId: string }) {
  const cart = useQuery({
    queryKey: cartKey(memberId), queryFn: ({ signal }) => loadCart(memberId, signal),
    retry: false, gcTime: 0, staleTime: 0,
  });
  const remove = useMutation({
    mutationFn: (id: string) => changeCart(memberId, id, "delete"),
    onSuccess: async () => { await cart.refetch(); },
  });
  const items = cart.data ?? [];
  const available = items.filter(item => item.status === "available").length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link href="/explore" className="inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline">
        <ArrowLeft size={17} />Continue shopping
      </Link>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Shopping cart</h1>
      {cart.isPending ? <p role="status" className={panel + " motion-safe:animate-pulse"}>Loading your cart…</p>
        : cart.isError ? <div role="alert" className={panel}>Couldn’t load your cart. <Button onClick={() => cart.refetch()}>Try again</Button></div>
        : !items.length ? (
          <section className={panel + " flex flex-col items-center gap-4 py-14! text-center"}>
            <ShoppingBag className="size-16 rounded-full bg-red-50 p-4 text-red-700" />
            <h2 role="status" className="text-2xl font-bold">Your cart is empty</h2>
            <p className="text-zinc-600">Explore digital assets and save your picks here.</p>
            <Button asChild><Link href="/explore">Explore products</Link></Button>
          </section>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className={panel}>
              {remove.isError && <p role="alert" className="mb-4 text-red-700">{remove.error.message}</p>}
              <ul>{items.map(item => (
                <CartRow key={item.id} item={item} busy={remove.isPending} remove={() => remove.mutate(item.id)} />
              ))}</ul>
            </div>
            <aside className="rounded-3xl bg-linear-to-br from-zinc-900 via-zinc-950 to-[#4b1018] p-6 text-white">
              <h2 className="text-xl font-bold">Cart summary</h2>
              <dl aria-live="polite" className="my-5 space-y-3 border-y border-white/15 py-5 text-sm">
                <div className="flex justify-between"><dt>Saved items</dt><dd>{items.length}</dd></div>
                <div className="flex justify-between"><dt>Available licenses</dt><dd>{available}</dd></div>
              </dl>
              <p className="text-sm text-zinc-300">One license per product. Your cart is saved to your Buyer account.</p>
              {available < items.length && <p className="mt-3 text-sm text-red-200">Remove unavailable or already owned items.</p>}
              {available === items.length && !remove.isPending && (
                <Button className="mt-5 w-full" asChild>
                  <Link href="/checkout" prefetch={false}>Review checkout</Link>
                </Button>
              )}
            </aside>
          </div>
        )}
    </div>
  );
}
