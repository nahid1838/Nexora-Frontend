"use client";

import { useLinkStatus } from "next/link";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// Fixed-size inline hint inside a <Link>; fades in and spins while navigation is pending.
// Space is always reserved so the pending state never shifts the link label.
export function LinkPending() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none inline-flex size-4 shrink-0 items-center justify-center transition-opacity duration-200",
        pending ? "opacity-100" : "opacity-0",
      )}
    >
      <LoaderCircle className={cn("size-3.5", pending && "motion-safe:animate-spin")} />
    </span>
  );
}
