"use client";

import { useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { Package, PackageOpen, SearchX } from "lucide-react";
import { ProductCover } from "@/components/marketplace/ProductPreview";
import { price } from "@/components/marketplace/ProductCard";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { inventory, productsPath } from "../products/api";
import { SellerCard } from "./SellerCard";
import { SellerSearch } from "./SellerShell";

export function RecentProducts({ memberId }: { memberId: string }) {
  const search = useContext(SellerSearch).trim().toLowerCase();
  const query = useQuery({
    queryKey: ["seller", "products", memberId, "recent"],
    queryFn: ({ signal }) => inventory(memberId, signal, 1, 6),
    retry: false,
    gcTime: 0,
  });
  const products = query.data?.data ?? [];
  const results = products.filter(item =>
    [item.name, item.category, item.status].some(value => value?.toLowerCase().includes(search)));

  return (
    <SellerCard id="recent-products" tabIndex={-1} aria-labelledby="recent-heading"
      className={search ? "order-first col-span-full scroll-mt-5" : "col-span-full scroll-mt-5"}>
      <h2 id="recent-heading" className="flex items-center gap-2 font-semibold">
        <Package size={19} /> Recent products
        <Link className="ml-auto text-sm text-[#ff858a] hover:underline" href={productsPath}>View all</Link>
      </h2>
      {query.isPending ? (
        <div role="status" className="mt-5 space-y-3 motion-safe:animate-pulse">
          <span className="sr-only">Loading recent products…</span>
          <div className="h-14 rounded-xl bg-[#26262b]" /><div className="h-14 rounded-xl bg-[#26262b]" />
        </div>
      ) : query.isError ? (
        <div role="alert" className="grid justify-items-center gap-4 py-8 text-sm">
          Couldn’t load your products.
          <Button variant="secondary" onClick={() => query.refetch()}>Try again</Button>
        </div>
      ) : !results.length ? (
        <div role="status" className="flex flex-col items-center gap-2 py-8 text-center">
          <span className="mb-2 rounded-2xl bg-[#26262b] p-4 text-[#ff656b]">
            {products.length ? <SearchX /> : <PackageOpen />}
          </span>
          <strong>{products.length ? "No matching recent products" : "No products yet"}</strong>
          <p className="text-sm text-[#b4b4be]">{products.length ? "Try another title, category or status." : "Use Add New Product to prepare your first listing."}</p>
        </div>
      ) : (
        <>
          <p className="my-3 text-sm text-[#b4b4be]" role="status">
            {search ? results.length + " of " + products.length + " recent products" : "Latest submissions · Newest first"}
          </p>
          <ul className="divide-y divide-white/10">
            {results.map(item => (
              <li key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-6">
                <span className="relative grid h-14 w-20 place-items-center overflow-hidden rounded-xl bg-[#26262b] text-center">
                  <ProductCover src={item.thumbnail} sizes="80px" />
                </span>
                <div className="wrap-anywhere">
                  <Link href={productsPath + "/" + item.id} className="font-bold hover:underline">{item.name}</Link>
                  <p className="text-sm text-[#b4b4be]">{item.category ?? "Uncategorized"}</p>
                </div>
                <span className="w-fit rounded-full border border-white/10 bg-[#26262b] px-2 py-1 text-xs data-[status=Rejected]:text-[#ff858a] data-[status=Pending]:text-amber-200" data-status={item.status}>{item.status}</span>
                <span className="text-right font-semibold wrap-anywhere">{price(item.effectivePrice)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </SellerCard>
  );
}
