"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { GitCompareArrows, Heart } from "lucide-react";
import { loadSession, sessionKey } from "@/lib/auth/session";
import { toggleComparison, useComparison } from "./useComparison";
import { useSaveProduct, useWishlist } from "./useWishlist";

const action = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-red-700 disabled:opacity-60 aria-pressed:bg-red-50 aria-pressed:text-red-700";

export function ProductActions({ id, name }: { id: string; name: string }) {
  const session = useQuery({ queryKey: sessionKey, queryFn: loadSession, retry: false, staleTime: 30000 });
  const user = session.data?.user;
  const memberId = user?.role === "Buyer" ? user.id : undefined;
  const wishlist = useWishlist(memberId);
  const saved = wishlist.data?.some(item => item.id === id) ?? false;
  const save = useSaveProduct(memberId, id);
  const ids = useComparison();
  const selected = ids.includes(id);
  const [error, setError] = useState("");

  return (
    <div className="mt-3 flex flex-wrap items-center gap-1 text-zinc-700">
      {memberId ? (
        <button type="button" className={action} aria-pressed={saved} aria-label={"Save " + name + " to wishlist"}
          disabled={save.isPending || wishlist.isPending}
          onClick={() => wishlist.isError ? wishlist.refetch() : save.mutate(saved)}>
          <Heart size={16} fill={saved ? "currentColor" : "none"} />
          {wishlist.isError ? "Retry wishlist" : saved ? "Saved" : "Save"}
        </button>
      ) : !user && (
        <Link className={action} prefetch={false} href={"/login?returnTo=" + encodeURIComponent("/products/" + id)}
          aria-label={"Sign in to save " + name}><Heart size={16} /> Save</Link>
      )}
      <button type="button" className={action} aria-pressed={selected} aria-label={"Compare " + name}
        onClick={() => setError(toggleComparison(id))}>
        <GitCompareArrows size={16} /> {selected ? "Added" : "Compare"}
      </button>
      {(selected || ids.length === 3) && <Link className={action + " text-red-700"} href="/compare">View ({ids.length})</Link>}
      {error && <p role="alert" className="w-full text-xs text-red-700">{error}</p>}
      {save.isError && <p role="alert" className="w-full text-xs text-red-700">{save.error.message}</p>}
    </div>
  );
}

export function ComparisonLink() {
  const ids = useComparison();
  return (
    <Link href="/compare" className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-zinc-950 px-5 text-sm font-bold text-white hover:bg-red-700">
      <GitCompareArrows size={17} /> Compare products ({ids.length}/3)
    </Link>
  );
}
