"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import ui from "@/components/ui/public.module.css";

export function RetryProducts() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button type="button" className={ui.primaryAction} disabled={pending}
      onClick={() => startTransition(() => router.refresh())}>
      {pending ? "Retrying…" : "Try again"}
    </button>
  );
}
