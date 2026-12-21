"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { browserApi } from "@/lib/api/browser";
import { ApiError, type PaginatedResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";

export type Review = { id: string; comment: string; rating: number; product: string };
type Props = { memberId: string; productId: string; title: string; editing?: boolean };

export function ReviewEditor({ memberId, productId, title, editing }: Props) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ["reviews", "mine", memberId, productId],
    enabled: open, retry: false, gcTime: 0, staleTime: 0, refetchOnWindowFocus: false,
    queryFn: async ({ signal }) => {
      const headers = await memberHeaders(memberId);
      const response = await browserApi.get<PaginatedResult<Review>>("/reviews/me", { headers, params: { productId }, signal });
      return response.data.data[0] ?? null;
    },
  });

  function finished(message: string) {
    setOpen(false);
    setNotice(message);
    void cache.invalidateQueries({ queryKey: ["reviews"] });
    void cache.invalidateQueries({ queryKey: ["buyer", "account", memberId] });
  }

  return (
    <div>
      <Sheet open={open} onOpenChange={value => { setOpen(value); setNotice(""); }}>
        <SheetTrigger className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-bold text-red-700 hover:bg-red-50">
          <Star size={16} aria-hidden /> {editing ? "Manage review" : "Review product"}
        </SheetTrigger>
        <SheetContent className="bg-white text-zinc-950">
          <SheetTitle className="mt-10 text-2xl font-bold">Your review</SheetTitle>
          <SheetDescription className="mt-2 text-sm wrap-anywhere text-zinc-600">{title}</SheetDescription>
          {query.isError ? <Button className="mt-5" onClick={() => query.refetch()}>Retry loading review</Button>
            : query.isPending || query.isFetching ? <p role="status" className="mt-6">Loading review…</p>
            : <ReviewForm memberId={memberId} productId={productId} review={query.data} finished={finished} />}
        </SheetContent>
      </Sheet>
      {notice && <p role="status" className="text-xs font-semibold">{notice}</p>}
    </div>
  );
}

type FormProps = Pick<Props, "memberId" | "productId"> & { review: Review | null; finished: (message: string) => void };

function ReviewForm({ memberId, productId, review, finished }: FormProps) {
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [comment, setComment] = useState(review?.comment ?? "");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(remove = false) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const headers = await memberHeaders(memberId);
      const input = { rating, comment: comment.trim() };
      if (remove && review) await browserApi.delete("/reviews/" + review.id, { headers });
      else if (review) await browserApi.patch("/reviews/" + review.id, input, { headers });
      else await browserApi.post("/products/" + productId + "/reviews", input, { headers });
      finished(remove ? "Review deleted." : "Review saved.");
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Couldn’t save your review. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-7 space-y-6" onSubmit={event => { event.preventDefault(); if (!confirm) void save(); }}>
      <fieldset disabled={busy || confirm}>
        <legend className="font-semibold">Rating</legend>
        <div className="mt-2 flex">
          {[1, 2, 3, 4, 5].map(value => (
            <label key={value} className="cursor-pointer">
              <input className="peer sr-only" type="radio" name="rating" required checked={rating === value}
                aria-label={value + " out of 5 stars"} onChange={() => setRating(value)} />
              <Star aria-hidden className="size-11 rounded-lg p-2 text-red-700 peer-focus-visible:outline-2"
                fill={value <= rating ? "currentColor" : "none"} />
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block font-semibold">Your experience
        <textarea value={comment} onChange={event => setComment(event.target.value)} disabled={busy || confirm}
          required maxLength={1000} rows={6} placeholder="What worked well? What could be better?"
          className="mt-2 block w-full rounded-2xl border border-zinc-300 p-4 text-sm font-normal focus:outline-red-700" />
        <span className="mt-1 block text-right text-xs text-zinc-600">{comment.length} / 1,000</span>
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {confirm ? (
        <div className="space-y-3">
          <p className="font-semibold">Delete this review?</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={busy} onClick={() => save(true)}>Delete review</Button>
            <Button type="button" disabled={busy} variant="secondary" onClick={() => setConfirm(false)}>Cancel</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy || !rating || !comment.trim()}>{busy ? "Saving…" : review ? "Save changes" : "Publish review"}</Button>
          {review && <Button type="button" disabled={busy} variant="secondary" onClick={() => setConfirm(true)}><Trash2 /> Delete</Button>}
        </div>
      )}
    </form>
  );
}
