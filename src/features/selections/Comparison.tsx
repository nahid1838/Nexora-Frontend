"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { price, type ProductSummary } from "@/components/marketplace/ProductCard";
import { ProductCover } from "@/components/marketplace/ProductPreview";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import { toggleComparison, useComparison } from "./useComparison";

type Compared = ProductSummary & { format: string };

export function Comparison() {
  const ids = useComparison();
  const reduced = useReducedMotion();
  const [error, setError] = useState("");
  const query = useQuery({
    queryKey: ["compare", ids],
    enabled: ids.length > 0, retry: false, staleTime: 0,
    queryFn: async ({ signal }) => {
      const result = await browserApi.get<ApiResult<Compared[]>>("/products/compare", {
        params: { ids: ids.join(",") }, signal,
      });
      return result.data.data;
    },
  });
  const products = ids.map(id => query.data?.find(product => product.id === id));
  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <header className="flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-zinc-950 p-6 text-white sm:p-9">
        <div>
          <p className="mb-2 text-xs font-bold tracking-widest text-red-200 uppercase">{ids.length} of 3 selected</p>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Compare products</h1>
        </div>
        <Button asChild><Link href="/explore"><Plus /> Explore products</Link></Button>
      </header>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!ids.length ? <p className="rounded-3xl bg-white p-8 text-center">Choose Compare on up to three products to see them side by side.</p>
        : query.isPending ? <p role="status" className="motion-safe:animate-pulse">Loading comparison…</p>
        : query.isError ? <div role="alert">Couldn’t load products. <Button onClick={() => query.refetch()}>Try again</Button></div>
        : (
          <motion.div initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
            <table className="w-full table-fixed text-center text-sm wrap-anywhere">
              <caption className="sr-only">Selected product prices, categories, formats and ratings</caption>
              <thead>
                <tr>{ids.map((id, index) => {
                  const product = products[index];
                  return (
                    <th scope="col" className="align-top border-zinc-200 p-2 not-first:border-l sm:p-5" key={id}>
                      <button type="button" className="ml-auto flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-red-50 hover:text-red-700"
                        aria-label={"Remove " + (product?.name ?? "unavailable product")} onClick={() => setError(toggleComparison(id))}>
                        <X size={18} />
                      </button>
                      {product ? <Link href={"/products/" + id} className="block hover:text-red-700">
                        <div className="relative mb-3 aspect-video overflow-hidden rounded-xl bg-zinc-900 text-white">
                          <ProductCover src={product.thumbnail} sizes="(max-width: 700px) 33vw, 360px" />
                        </div>
                        {product.name}
                      </Link> : "Unavailable"}
                    </th>
                  );
                })}</tr>
              </thead>
              {["Price", "Category", "File format", "Rating"].map(label => (
                <tbody key={label}>
                  <tr><th scope="rowgroup" colSpan={ids.length} className="bg-zinc-100 p-2 text-xs font-semibold tracking-wider text-zinc-600 uppercase">{label}</th></tr>
                  <tr>{products.map((product, i) => (
                    <td key={ids[i]} className="border-zinc-200 px-1 py-4 font-semibold not-first:border-l sm:p-5">
                      {product ? comparisonValue(product, label) : "—"}
                    </td>
                  ))}</tr>
                </tbody>
              ))}
            </table>
          </motion.div>
        )}
    </div>
  );
}

function comparisonValue(product: Compared, label: string) {
  if (label === "Price") return price(product.effectivePrice);
  if (label === "Category") return product.category;
  if (label === "File format") return product.format.toUpperCase();
  return product.ratingCount && product.averageRating !== null
    ? product.averageRating.toFixed(1) + " / 5 (" + product.ratingCount + ")" : "No ratings yet";
}
