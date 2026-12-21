"use client";

import { useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { browserApi } from "@/lib/api/browser";
import { ApiError, type ApiResult } from "@/lib/api/client";
import { memberHeaders } from "@/lib/auth/session";

type Props = { memberId: string; orderId: string; productId: string; title: string };

export function DownloadButton({ memberId, orderId, productId, title }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function download() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const headers = await memberHeaders(memberId);
      const path = "/orders/" + orderId + "/downloads/" + productId;
      const response = await browserApi.get<ApiResult<{ url: string }>>(path, { headers, timeout: 45000 });
      // Keep each short-lived URL out of React state, query caches and browser storage.
      const url = new URL(response.data.data.url);
      if (url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co")
        || !url.pathname.startsWith("/storage/v1/object/sign/")) throw new Error("Invalid download link");
      const link = document.createElement("a");
      link.href = url.href;
      link.referrerPolicy = "no-referrer";
      link.download = "";
      link.click();
    } catch (cause) {
      if (cause instanceof ApiError && [401, 403].includes(cause.status)) {
        setError("Sign in with the account that purchased this item.");
      } else {
        setError("Couldn’t prepare this ZIP. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full">
      <Button variant="secondary" disabled={busy} onClick={download}
        className="w-full sm:w-auto" aria-label={"Download ZIP for " + title} aria-busy={busy}>
        {busy ? <LoaderCircle className="motion-safe:animate-spin" /> : <Download />}
        {busy ? "Preparing ZIP…" : "Download ZIP"}
      </Button>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
