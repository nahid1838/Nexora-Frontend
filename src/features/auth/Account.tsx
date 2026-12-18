"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { browserApi } from "@/lib/api/browser";
import { loadSession, sessionKey } from "@/lib/auth/session";

export function Account() {
  const cache = useQueryClient();
  const session = useQuery({ queryKey: sessionKey, queryFn: loadSession, retry: false, staleTime: 0 });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const toast = sessionStorage.getItem("auth-notice");
    if (!toast) return;
    const timer = window.setTimeout(() => setMessage(""), 4000);
    const frame = requestAnimationFrame(() => {
      sessionStorage.removeItem("auth-notice");
      setMessage(toast);
    });
    return () => { clearTimeout(timer); cancelAnimationFrame(frame); };
  }, []);

  async function logout() {
    setBusy(true);
    try {
      await browserApi.post("/auth/sign-out", {});
      cache.clear();
      window.location.replace("/");
    } catch {
      setMessage("Sign out failed. Please try again.");
      setBusy(false);
    }
  }

  const user = session.data?.user;
  return (
    <div className="mt-8">
      {session.isPending ? <p role="status">Checking session…</p> :
        session.isError ? <div className="flex flex-wrap justify-center gap-5">
          <button onClick={() => session.refetch()}>Session unavailable · Retry</button>
          <button onClick={logout} disabled={busy}>Sign out</button>
        </div> :
        user ? <><p className="mb-4">Welcome, {user.name}</p>
          <button className="cursor-pointer rounded-xl bg-white px-5 py-3 text-black" disabled={busy} onClick={logout}>Sign out</button></> :
          <div className="flex justify-center gap-5 items-center">
            <Link href="/login">Sign in</Link>
            <Link className="rounded-xl bg-[#c51924] px-5 py-3 font-semibold" href="/register">Create account</Link>
          </div>}
      {message && <p role="status" className="fixed top-6 left-1/2 -translate-x-1/2 rounded-xl bg-white px-5 py-3 text-black shadow-xl">{message}</p>}
    </div>
  );
}
