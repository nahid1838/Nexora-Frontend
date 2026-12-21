"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { ProductCard } from "@/components/marketplace/ProductCard";
import { Button } from "@/components/ui/button";
import { useSaveProduct, useWishlist } from "./useWishlist";

function Unavailable({ id, memberId }: { id: string; memberId: string }) {
  const remove = useSaveProduct(memberId, id);
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-6">
      <p className="mb-4 font-semibold">This product is currently unavailable.</p>
      <Button variant="secondary" disabled={remove.isPending} onClick={() => remove.mutate(true)}>Remove from wishlist</Button>
      {remove.isError && <p role="alert">{remove.error.message}</p>}
    </div>
  );
}

export function Wishlist({ memberId }: { memberId: string }) {
  const query = useWishlist(memberId);
  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <header className="rounded-3xl bg-zinc-950 bg-[radial-gradient(ellipse_at_right,#881427,transparent_70%)] p-7 text-white sm:p-10">
        <Heart className="mb-5 text-red-300" aria-hidden />
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">My wishlist</h1>
        <p className="mt-3 text-sm text-zinc-200">Save products for later. Select Saved to remove an item.</p>
      </header>
      {query.isPending ? <p role="status" className="motion-safe:animate-pulse">Loading wishlist…</p>
        : query.isError ? <div role="alert">Couldn’t load your wishlist. <Button onClick={() => query.refetch()}>Try again</Button></div>
        : !query.data.length ? (
          <section className="space-y-4 rounded-3xl bg-white p-8 text-center">
            <h2 className="text-xl font-bold">No saved products yet</h2>
            <Button asChild><Link href="/explore">Explore products</Link></Button>
          </section>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {query.data.map(({ id, product }) => product
              ? <ProductCard key={id} product={product} />
              : <Unavailable key={id} id={id} memberId={memberId} />)}
          </div>
        )}
    </div>
  );
}
