"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Logo } from "@/components/brand/Logo";
import { browserApi } from "@/lib/api/browser";
import { ApiError } from "@/lib/api/client";
import { loadSession, sessionKey, verifyMember } from "@/lib/auth/session";
import { afterLogin, returnPath } from "@/lib/auth/return-path";
import styles from "./auth.module.css";

export function AuthForm({ signup }: { signup: boolean }) {
  const session = useQuery({ queryKey: sessionKey, queryFn: loadSession, retry: false, staleTime: 0 });
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [problem, setProblem] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [destination, setDestination] = useState("/");

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const path = returnPath(query.get("returnTo"));
    if (session.data?.user && !session.isFetching) window.location.replace(afterLogin(path, session.data.user.role));
    if (session.error instanceof ApiError && session.error.status === 403) window.location.replace("/unauthorized");
    const frame = requestAnimationFrame(() => {
      setDestination(path);
      if (query.get("error")) setProblem("Google sign-in did not finish. Please try again.");
    });
    return () => cancelAnimationFrame(frame);
  }, [session.data, session.isFetching, session.error]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setErrors({});
    setProblem("");
    try {
      await browserApi.post(signup ? "/auth/sign-up/email" : "/auth/sign-in/email", fields);
      const member = await verifyMember();
      sessionStorage.setItem("auth-notice", signup ? "Account created. Welcome to Nexora!" : "Signed in successfully.");
      window.location.replace(afterLogin(destination, member.role));
    } catch (error) {
      setProblem(error instanceof ApiError ? error.message : "Please try again.");
      if (error instanceof ApiError && error.fields) setErrors(error.fields);
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    try {
      const { data } = await browserApi.post<{ url: string }>("/auth/sign-in/social", { provider: "google", returnTo: destination });
      if (new URL(data.url).origin !== "https://accounts.google.com") throw new Error();
      window.location.assign(data.url);
    } catch {
      setProblem("Google sign-in is unavailable.");
      setBusy(false);
    }
  }

  const fields = [
    ...(signup ? [
      ["name", "Full name", "text", "name", "Your name"],
      ["image", "Profile image URL", "url", "url", "https://…"],
    ] : []),
    ["email", "Email address", "email", "email", "you@example.com"],
    ["password", "Password", show ? "text" : "password", signup ? "new-password" : "current-password", "Enter your password"],
  ];
  const alternate = (signup ? "/login" : "/register") + (destination === "/" ? "" : "?returnTo=" + encodeURIComponent(destination));
  return (
    <main className={styles.shell}>
      <aside className={styles.art}>
        <Link href="/"><Logo surface="dark" /></Link>
        <div className={styles.emblem} aria-hidden="true" />
        <p>Digital tools for<br /><strong>your next idea.</strong></p>
      </aside>
      <section className={styles.panel}>
        <div className={styles.content}>
          <h1>{signup ? "Create your account" : "Welcome back"}</h1>
          <p>{signup ? "Join Nexora to discover digital products." : "Sign in to your Nexora account."}</p>
          {session.isPending || session.data?.user ? <p role="status">Restoring your session…</p> :
            session.isError ? <button className={styles.primary} onClick={() => session.refetch()}>Session unavailable · Retry</button> :
            <>
              <form onSubmit={submit}>
                {fields.map(([key, label, type, autoComplete, placeholder]) => (
                  <div key={key}>
                    <label htmlFor={key}>{label}</label>
                    <div className={styles.field}>
                      <input id={key} name={key} type={type} autoComplete={autoComplete} required
                        placeholder={placeholder} aria-invalid={!!errors[key]} aria-describedby={key + "-help"} />
                      {key === "password" && <button type="button" aria-pressed={show} onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>}
                    </div>
                    <small id={key + "-help"} className={errors[key] ? styles.error : ""}>
                      {errors[key] || (signup && key === "password" && "At least 6 characters, including uppercase and lowercase letters.")}
                    </small>
                  </div>
                ))}
                {problem && <p className={styles.error} role="alert">{problem}</p>}
                <button className={styles.primary} disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Sign in"} <span aria-hidden="true">→</span></button>
              </form>
              {session.data?.google && (
                <>
                  <div className={styles.divider}>or</div>
                  <button type="button" disabled={busy} className={styles.google} onClick={google}>
                    <Image src="/brand/google.svg" width={22} height={22} alt="" />
                    Continue with Google
                  </button>
                </>
              )}
            </>}
          <footer>{signup ? "Already a member?" : "New to Nexora?"} <Link href={alternate}>{signup ? "Sign in" : "Create account"}</Link></footer>
        </div>
      </section>
    </main>
  );
}
