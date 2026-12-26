import type { ReactNode } from "react";
import { AdminIcon } from "./AdminIcon";

export function AdminPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-[1.5rem] border border-line/80 bg-panel p-[clamp(1.1rem,2.4vw,2rem)] text-ink shadow-[var(--shadow-sm)]" aria-label={title}>
      <div className="mb-5 flex items-center gap-3 sm:mb-6">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-2xl bg-soft text-accent">
          <AdminIcon name="shield" />
        </span>
        <h2 className="text-[1.25rem] leading-tight font-[720] tracking-[-0.04em] wrap-anywhere">{title}</h2>
      </div>
      {children}
    </section>
  );
}
