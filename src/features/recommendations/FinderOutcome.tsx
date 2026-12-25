"use client";

import { motion } from "motion/react";
import {
  AlertTriangle,
  ListFilter,
  LoaderCircle,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard, price } from "@/components/marketplace/ProductCard";
import type { RecommendationConstraints, RecommendationResponse } from "./api";

export type FinderPhase =
  | { kind: "idle" }
  | { kind: "loading"; query: string }
  | { kind: "stopped"; query: string }
  | { kind: "done"; query: string; data: RecommendationResponse }
  | { kind: "error"; query: string; message: string; code: string };

type SharedProps = {
  reduced: boolean;
  onRetry: (query: string) => void;
  onEdit: () => void;
};

type Props = SharedProps & { phase: FinderPhase };

const skeletonCards = [0, 1, 2];

export function FinderOutcome({ phase, reduced, onRetry, onEdit }: Props) {
  switch (phase.kind) {
    case "idle":
      return null;
    case "loading":
      return <LoadingView query={phase.query} reduced={reduced} />;
    case "stopped":
      return <StoppedView query={phase.query} onRetry={onRetry} onEdit={onEdit} />;
    case "error":
      return <ErrorView query={phase.query} message={phase.message} onRetry={onRetry} onEdit={onEdit} />;
    case "done":
      return <DoneView query={phase.query} data={phase.data} reduced={reduced} onRetry={onRetry} onEdit={onEdit} />;
  }
}

function LoadingView({ query, reduced }: { query: string; reduced: boolean }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <p className="flex items-start gap-2 text-sm font-medium text-zinc-700">
        <LoaderCircle className="mt-0.5 size-4 shrink-0 animate-spin text-[#b21220]" aria-hidden="true" />
        <span className="break-words">
          Finding matches for “{query}”…{" "}
          <span className="font-normal text-zinc-500">This can take a few seconds.</span>
        </span>
      </p>
      <div aria-hidden="true" className="@container mt-3">
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
          {skeletonCards.map(index => (
            <motion.div
              key={index}
              className="overflow-hidden rounded-[1.25rem] border border-zinc-200 bg-white"
              animate={reduced ? undefined : { opacity: [0.55, 1, 0.55] }}
              transition={reduced ? undefined : { duration: 1.5, repeat: Infinity, ease: "easeInOut", delay: index * 0.15 }}
            >
              <div className="aspect-[16/10] bg-gradient-to-br from-zinc-100 via-zinc-200 to-zinc-100" />
              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-4">
                  <span className="h-3 w-24 rounded-full bg-zinc-200" />
                  <span className="h-3 w-16 rounded-full bg-zinc-100" />
                </div>
                <div className="h-4 w-4/5 rounded-full bg-zinc-200" />
                <div className="h-3 w-1/2 rounded-full bg-zinc-100" />
                <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-4">
                  <span className="h-5 w-20 rounded-full bg-zinc-200" />
                  <span className="h-9 w-28 rounded-xl bg-zinc-100" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      <p className="mt-3 text-xs text-zinc-500">Press Stop to cancel if it takes too long.</p>
    </div>
  );
}

function StoppedView({ query, onRetry, onEdit }: { query: string } & Omit<SharedProps, "reduced">) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-700"
    >
      <span className="min-w-0 break-words">
        AI search stopped. <span className="text-zinc-500">No new results replaced the page.</span>
      </span>
      <span className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          className="rounded-2xl px-4 text-xs"
          onClick={() => onRetry(query)}
        >
          <RotateCcw aria-hidden="true" /> Try again
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="rounded-2xl px-4 text-xs text-zinc-700 hover:bg-white hover:text-zinc-950"
          onClick={onEdit}
        >
          Edit request
        </Button>
      </span>
    </div>
  );
}

function ErrorView({ query, message, onRetry, onEdit }: { query: string; message: string } & Omit<SharedProps, "reduced">) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50/80 px-4 py-3.5">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#b21220]" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#7f1017]">Couldn’t get AI recommendations</p>
          <p className="mt-0.5 break-words text-sm text-red-900/80">{message}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              className="rounded-2xl px-4 text-xs"
              onClick={() => onRetry(query)}
            >
              <RotateCcw aria-hidden="true" /> Try again
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="rounded-2xl px-4 text-xs text-zinc-700 hover:bg-white hover:text-zinc-950"
              onClick={onEdit}
            >
              Edit request
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ConstraintChips({ constraints }: { constraints: RecommendationConstraints }) {
  const chips: { key: string; label: string }[] = [];
  if (constraints.maxPrice !== null) chips.push({ key: "max", label: "Up to " + price(constraints.maxPrice) });
  if (constraints.minPrice !== null) chips.push({ key: "min", label: "From " + price(constraints.minPrice) });
  if (constraints.category) chips.push({ key: "category", label: constraints.category });
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {chips.map(chip => (
        <span
          key={chip.key}
          className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-700"
        >
          {chip.label}
        </span>
      ))}
    </div>
  );
}

function DoneView({
  query,
  data,
  reduced,
  onRetry,
  onEdit,
}: { query: string; data: RecommendationResponse } & SharedProps) {
  const { results, constraints, mode, notice } = data;
  const fallback = mode === "fallback";

  if (!results.length) {
    return (
      <div role="status" className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/80 px-5 py-8 text-center">
        <span className="mx-auto grid size-11 place-items-center rounded-full bg-white text-[#b21220] shadow-sm">
          <Search className="size-5" aria-hidden="true" />
        </span>
        <h4 className="mt-3 text-base font-bold tracking-tight text-zinc-950">No matching products</h4>
        <p className="mx-auto mt-1 max-w-md break-words text-sm text-zinc-600">
          {notice ?? "Nothing matched your request. Try a different budget or describe what you need another way."}
        </p>
        <div className="mt-3 flex justify-center">
          <ConstraintChips constraints={constraints} />
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button type="button" variant="secondary" className="rounded-2xl px-4 text-xs" onClick={() => onRetry(query)}>
            <RotateCcw aria-hidden="true" /> Try again
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="rounded-2xl px-4 text-xs text-zinc-700 hover:bg-white hover:text-zinc-950"
            onClick={onEdit}
          >
            Edit request
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {fallback && (
        <div
          role="status"
          className="mb-4 flex flex-wrap items-start justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3"
        >
          <div className="flex min-w-0 items-start gap-3">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-amber-950">AI is unavailable — showing regular search results</p>
              <p className="mt-0.5 break-words text-sm text-amber-900/80">
                {notice ?? "These are ordinary catalog matches for your request. You can retry in a moment."}
              </p>
            </div>
          </div>
          <Button type="button" variant="secondary" className="rounded-2xl px-4 text-xs" onClick={() => onRetry(query)}>
            <RotateCcw aria-hidden="true" /> Try AI again
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <p role="status" className="flex min-w-0 items-center gap-2 text-sm font-semibold text-zinc-800">
          {fallback
            ? <ListFilter className="size-4 shrink-0 text-zinc-500" aria-hidden="true" />
            : <Sparkles className="size-4 shrink-0 text-[#b21220]" aria-hidden="true" />}
          <span className="break-words">
            {fallback ? "Regular search results" : "AI recommendations"} for “{query}”{" "}
            <span className="font-normal text-zinc-500">
              · {results.length} {results.length === 1 ? "product" : "products"}
            </span>
          </span>
        </p>
        <ConstraintChips constraints={constraints} />
      </div>

      <div className="@container mt-3">
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
          {results.map((item, index) => (
            <motion.div
              key={item.id}
              className="h-full [&>article]:h-full"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: reduced ? 0 : Math.min(index * 0.05, 0.3), ease: "easeOut" }}
            >
              <ProductCard product={item} reason={fallback ? null : item.reason} />
            </motion.div>
          ))}
        </div>
      </div>

      {!fallback && (
        <p className="mt-3 text-xs leading-relaxed text-zinc-500">
          Reasons are written by AI from each product’s own details. Check the product page before buying.
        </p>
      )}
    </div>
  );
}
