"use client";

import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export type ReportMeta = { total: number; page: number; pageSize: number; totalPages: number };

const box = "rounded-[1.65rem] border border-white/5 bg-[#1c1c20] p-5 text-sm sm:p-6";

// Shared loading, error and pagination states for the Seller report lists.
export function SellerReport({ pending, error, label, meta, updating, onRetry, onPage, children }: {
  pending: boolean;
  error: boolean;
  label: string;
  meta?: ReportMeta | null;
  updating?: boolean;
  onRetry?: () => void;
  onPage?: (page: number) => void;
  children: ReactNode;
}) {
  if (pending) return <p role="status" className={box + " text-[#b4b4be]"}>Loading {label}…</p>;
  if (error) return (
    <div role="alert" className={box + " flex flex-wrap items-center gap-4"}>
      Couldn’t load {label}.
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
  return (
    <>
      {children}
      {meta && onPage && meta.totalPages > 1 && (
        <nav aria-label={label + " pages"} className="flex flex-wrap items-center justify-center gap-4">
          <Button variant="secondary" disabled={updating || meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
            <ArrowLeft /> Previous
          </Button>
          <span aria-live="polite" className="text-sm font-semibold">Page {meta.page} of {meta.totalPages}</span>
          <Button variant="secondary" disabled={updating || meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)}>
            Next <ArrowRight />
          </Button>
        </nav>
      )}
    </>
  );
}
