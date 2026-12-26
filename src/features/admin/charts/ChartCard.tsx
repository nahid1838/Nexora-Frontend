import type { ComponentProps, ReactNode } from "react";
import { AdminIcon } from "../AdminIcon";

export function ChartCard({ title, icon, tone = "bg-soft text-accent", className = "", children }: {
  title: string;
  icon: ComponentProps<typeof AdminIcon>["name"];
  tone?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={title}
      className={"flex h-full min-w-0 flex-col rounded-[1.5rem] border border-line/80 bg-panel p-4 shadow-[var(--shadow-sm)] transition-shadow duration-300 hover:shadow-[var(--shadow-md)] motion-reduce:transition-none sm:p-5 " + className}>
      <header className="flex items-center gap-2.5">
        <span className={"grid size-9 shrink-0 place-items-center rounded-xl " + tone}>
          <AdminIcon name={icon} />
        </span>
        <h3 className="text-[0.98rem] font-bold tracking-[-0.025em] text-ink">{title}</h3>
      </header>
      <div className="@container mt-4 flex min-w-0 flex-1 flex-col">{children}</div>
    </section>
  );
}

export function ChartEmpty({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-40 place-items-center rounded-2xl border border-dashed border-line bg-canvas/50 px-4 text-center text-sm text-muted">
      {children}
    </div>
  );
}
