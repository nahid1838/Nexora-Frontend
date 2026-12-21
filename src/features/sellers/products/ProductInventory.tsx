"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, PackageOpen, Search } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { ProductCover } from "@/components/marketplace/ProductPreview";
import { Button } from "@/components/ui/button";
import { SellerCard } from "../dashboard/SellerCard";
import { inventory, productsPath, statuses } from "./api";
import { ListingInfo } from "./ListingInfo";

export function ProductInventory({ memberId }: { memberId: string }) {
  const [page, setPage] = useState(1);
  const requested = useSearchParams().get("status");
  const status = statuses.find(value => value === requested) ?? "";
  const [search, setSearch] = useState("");
  const reduced = useReducedMotion();
  const query = useQuery({
    queryKey: ["seller", "products", memberId, page, status],
    queryFn: ({ signal }) => inventory(memberId, signal, page, 12, status),
    retry: false, gcTime: 0,
  });
  const term = search.trim().toLowerCase();
  const matches = query.data?.data.filter(item =>
    [item.name, item.category].some(value => value?.toLowerCase().includes(term)));
  const meta = query.data?.meta;

  function changePage(next: number) {
    setPage(next);
    setSearch("");
    window.scrollTo(0, 0);
  }

  function filterStatus(value: string) {
    window.history.replaceState(null, "", value ? productsPath + "?status=" + value : productsPath);
    changePage(1);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex min-h-12 w-full items-center gap-3 rounded-full bg-[#1c1c20] px-4 text-[#b4b4be] focus-within:ring-2 focus-within:ring-[#ff858a] sm:max-w-sm">
          <Search size={18} />
          <input type="search" aria-label="Search name or category on this page" placeholder="Search this page"
            className="min-w-0 flex-1 text-white outline-none! placeholder:text-[#b4b4be]" maxLength={100}
            value={search} onChange={event => setSearch(event.target.value)} />
        </label>
        <div role="group" aria-label="Product status" className="flex flex-wrap gap-1 rounded-3xl bg-[#1c1c20] p-1 sm:ml-auto">
          {["", ...statuses].map(value => (
            <Button key={value} variant="ghost" aria-pressed={value === status}
              className="px-3 aria-pressed:bg-white aria-pressed:text-black"
              onClick={() => filterStatus(value)}>{value || "All"}</Button>
          ))}
        </div>
      </div>
      {query.isPending ? (
        <SellerCard role="status" className="motion-safe:animate-pulse">Loading products…</SellerCard>
      ) : query.isError ? (
        <SellerCard role="alert">Couldn’t load your products. <Button onClick={() => query.refetch()}>Try again</Button></SellerCard>
      ) : (
        <>
          <p role="status" className="text-sm text-[#b4b4be]">
            {term ? matches?.length + " matches on this page" : meta?.total + " products · Newest first"}
          </p>
          {!matches?.length ? (
            <SellerCard className="space-y-3 text-center">
              <PackageOpen className="mx-auto text-[#ff858a]" size={36} />
              <h2 className="text-lg font-semibold">{term || status ? "No matching products" : "No products yet"}</h2>
              {term || status ? <Button variant="secondary" onClick={() => filterStatus("")}>Clear filters</Button>
                : <Button asChild><Link href={productsPath + "/add"}>Create your first listing</Link></Button>}
            </SellerCard>
          ) : (
            <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {matches.map((product, index) => {
                const href = productsPath + "/" + product.id;
                return (
                  <motion.li key={product.id} initial={reduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }} transition={{ duration: .22, delay: Math.min(index, 5) * .035 }}
                    className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-white/5 bg-[#1c1c20] transition-colors hover:border-[#ff5258]/50">
                    <Link href={href} aria-label={"View " + product.name}
                      className="relative grid aspect-[2/1] place-items-center bg-[#26262b] focus-visible:outline-offset-[-4px]! [&_img]:object-cover">
                      <ProductCover src={product.thumbnail} sizes="(min-width:1280px) 33vw, (min-width:768px) 50vw, 95vw" />
                    </Link>
                    <div className="p-5"><ListingInfo product={product} /></div>
                    <div className="mt-auto flex flex-wrap gap-2 px-5 pb-5">
                      <Button asChild variant="secondary" className="flex-1"><Link href={href}>Details <ArrowUpRight /></Link></Button>
                      {product.status !== "Archived" && <Button asChild variant="ghost"><Link href={href + "/edit"}>Edit</Link></Button>}
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          )}
          {meta && (page > 1 || meta.totalPages > 1) && (
            <nav aria-label="Product pages" className="flex flex-wrap items-center justify-center gap-3 text-sm">
              <Button variant="secondary" disabled={page <= 1} onClick={() => changePage(page - 1)}>Previous</Button>
              {page} / {meta.totalPages}
              <Button variant="secondary" disabled={page >= meta.totalPages} onClick={() => changePage(page + 1)}>Next</Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
