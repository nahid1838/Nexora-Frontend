"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { browserApi } from "@/lib/api/browser";

export function SignOut() {
  const cache = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function logout() {
    setBusy(true);
    try {
      await browserApi.post("/auth/sign-out", {});
      cache.clear();
      sessionStorage.removeItem("auth-notice");
      localStorage.setItem("nexora-logout", String(Date.now()));
      window.location.replace("/");
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }
  return (
    <button className="cursor-pointer rounded-xl bg-white px-5 py-3 text-black" disabled={busy} onClick={logout}>
      {busy ? "Signing out…" : failed ? "Retry sign out" : "Sign out"}
    </button>
  );
}
