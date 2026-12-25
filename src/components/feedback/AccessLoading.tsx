"use client";

import { motion, useReducedMotion } from "motion/react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

type Props = {
  /** Dark surface for the seller dashboard; light for buyer, admin and marketplace pages. */
  variant?: "light" | "dark";
  label?: string;
  hint?: string;
  /** Fill the viewport while a whole dashboard layout or redirect resolves. */
  fullPage?: boolean;
  className?: string;
};

// Branded loading gate shown while a server-side access check runs.
export function AccessLoading({
  variant = "light",
  label = "Checking your access…",
  hint = "We’re verifying your account. This only takes a moment.",
  fullPage = false,
  className,
}: Props) {
  const reduced = useReducedMotion() ?? false;
  const dark = variant === "dark";

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "grid w-full place-items-center px-4 py-12",
        fullPage
          ? dark
            ? "min-h-dvh bg-[#0b0b0d] text-white"
            : "min-h-dvh bg-[#f7f7f8] text-zinc-950"
          : "min-h-[60vh]",
        className,
      )}
    >
      <div
        className={cn(
          "flex w-full max-w-sm flex-col items-center rounded-3xl border px-6 py-8 text-center",
          dark
            ? "border-white/10 bg-[#141417] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.9)]"
            : "border-zinc-200 bg-white shadow-[0_18px_50px_-28px_rgba(24,21,26,0.3)]",
        )}
      >
        <span aria-hidden="true" className="relative grid size-14 place-items-center">
          <span className={cn("absolute inset-0 rounded-full border-[3px]", dark ? "border-white/10" : "border-red-100")} />
          <motion.span
            className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#d91c22]"
            animate={reduced ? undefined : { rotate: 360 }}
            transition={reduced ? undefined : { duration: 1.05, repeat: Infinity, ease: "linear" }}
          />
          <span className="drop-shadow-[0_8px_16px_rgba(217,28,34,0.35)]">
            <Logo compact />
          </span>
        </span>

        <p className={cn("mt-5 text-base font-bold tracking-tight", dark ? "text-white" : "text-zinc-950")}>{label}</p>
        <p className={cn("mt-1.5 text-sm leading-relaxed", dark ? "text-zinc-400" : "text-zinc-500")}>{hint}</p>

        <span
          aria-hidden="true"
          className={cn("mt-5 block h-1.5 w-36 overflow-hidden rounded-full", dark ? "bg-white/10" : "bg-zinc-100")}
        >
          <motion.span
            className="block h-full w-1/2 rounded-full bg-gradient-to-r from-[#ff8a90] via-[#d91c22] to-[#8f1017]"
            animate={reduced ? undefined : { x: ["-100%", "220%"] }}
            transition={reduced ? undefined : { duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </div>
    </div>
  );
}
