"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, ChartPie, PackageOpen } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { browserApi } from "@/lib/api/browser";
import type { ApiResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";
import { productsPath, type Listing } from "../products/api";
import { SellerCard } from "./SellerCard";

type Metrics = { total: number; counts: Record<Listing["status"], number> };
const segments = [
  { status: "Approved", label: "Active", color: "#ff5258" },
  { status: "Pending", label: "Pending", color: "#ffcc75" },
  { status: "Rejected", label: "Rejected", color: "#f4f4fa" },
  { status: "Archived", label: "Archived", color: "#888896" },
] as const;

async function loadMetrics(memberId: string, signal: AbortSignal) {
  const headers = await memberHeaders(memberId);
  const result = await browserApi.get<ApiResult<{ products: Metrics }>>("/dashboard/seller", { headers, signal });
  return result.data.data.products;
}

function ApprovalDonut({ total, counts }: Metrics) {
  const reduced = useReducedMotion();
  const visible = segments.filter(item => counts[item.status] > 0);

  return (
    <>
      <div className="relative mx-auto my-5 grid size-44 max-w-full place-items-center">
        <svg viewBox="0 0 120 120" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
          {visible.map(({ status, color }, index) => {
            // Place each arc after the previous counts. Keep tiny slices visible.
            const start = visible.slice(0, index).reduce((sum, item) => sum + counts[item.status], 0) / total;
            const share = counts[status] / total;
            const gap = visible.length === 1 ? 0 : Math.min(.012, share / 4);
            return (
              <motion.circle key={status} cx="60" cy="60" r="51" stroke={color} fill="none" strokeWidth="13"
                initial={reduced ? false : { pathLength: 0, pathOffset: start }}
                animate={{ pathLength: share - gap, pathOffset: start }}
                transition={{ duration: reduced ? 0 : .55, delay: reduced ? 0 : index * .06, ease: "easeOut" }} />
            );
          })}
        </svg>
        <div className="text-center">
          <strong className={total > 99999 ? "text-xl" : "text-3xl"}>{total.toLocaleString("en-US")}</strong>
          <p className="text-xs text-[#b4b4be]">Total products</p>
        </div>
      </div>
      <ul className="mt-auto grid grid-cols-2 gap-2">
        {segments.map(({ status, label, color }) => (
          <li key={status}>
            <Link href={productsPath + "?status=" + status}
              className="group block rounded-2xl bg-[#26262b] p-3 transition-colors hover:bg-[#35353b]">
              <span className="flex items-center gap-2 text-xs text-zinc-200">
                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />{label}
              </span>
              <span className="mt-1 flex items-center justify-between font-semibold wrap-anywhere">
                {counts[status].toLocaleString("en-US")}
                <ArrowUpRight size={14} className="shrink-0 text-[#b4b4be] group-hover:text-white" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function ProductApproval({ memberId }: { memberId: string }) {
  const query = useQuery({
    queryKey: ["seller", "products", memberId, "approval"],
    queryFn: ({ signal }) => loadMetrics(memberId, signal),
    retry: false, gcTime: 0,
  });

  return (
    <SellerCard aria-labelledby="approval-title" className="flex flex-col">
      <h2 id="approval-title" className="flex items-center gap-2 font-semibold">
        <ChartPie size={19} /> Product approval
      </h2>
      {query.isPending ? (
        <div role="status" className="my-auto py-6 motion-safe:animate-pulse">
          <span className="sr-only">Loading product counts…</span>
          <div className="mx-auto size-40 rounded-full border-16 border-white/5" />
          <div className="mt-5 h-20 rounded-2xl bg-white/5" />
        </div>
      ) : query.isError ? (
        <div role="alert" className="my-auto space-y-4 py-8 text-center text-sm">
          <p>Couldn’t load product counts.</p>
          <Button variant="secondary" onClick={() => query.refetch()}>Try again</Button>
        </div>
      ) : query.data.total === 0 ? (
        <div className="my-auto space-y-4 py-8 text-center">
          <PackageOpen size={36} className="mx-auto text-[#ff858a]" />
          <p className="font-semibold">0 products</p>
          <p className="text-sm text-[#b4b4be]">Submit your first product to track its approval here.</p>
          <Button asChild><Link href={productsPath + "/add"}>Add New Product</Link></Button>
        </div>
      ) : <ApprovalDonut {...query.data} />}
    </SellerCard>
  );
}
