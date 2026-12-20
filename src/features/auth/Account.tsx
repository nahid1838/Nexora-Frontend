"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SignOut } from "./SignOut";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { loadSession, sessionKey } from "@/lib/auth/session";

export function Account() {
  const session = useQuery({ queryKey: sessionKey, queryFn: loadSession, retry: false, staleTime: 0 });
  const [message, setMessage] = useState("");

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

  const user = session.data?.user;
  return (
    <div className="mt-8">
      {session.isPending ? <p role="status">Checking session…</p> :
        session.isError ? <div className="flex flex-wrap justify-center gap-5">
          <button onClick={() => session.refetch()}>Session unavailable · Retry</button>
          <SignOut />
        </div> :
        user ? <>
          <UserAvatar name={user.name} image={user.image} size={72}
            className="mx-auto mb-3 size-[72px] bg-[#39171e] text-xl font-semibold text-[#ffb1b4]" />
          <p className="mb-4">Welcome, {user.name}</p>
          <SignOut /></> :
          <div className="flex justify-center gap-5 items-center">
            <Link href="/login">Sign in</Link>
            <Link className="rounded-xl bg-[#c51924] px-5 py-3 font-semibold" href="/register">Create account</Link>
          </div>}
      {message && <p role="status" className="fixed top-6 left-1/2 -translate-x-1/2 rounded-xl bg-white px-5 py-3 text-black shadow-xl">{message}</p>}
    </div>
  );
}
