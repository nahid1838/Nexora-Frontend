import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function SellerCard({ children, className, ...props }: ComponentProps<"section">) {
  return (
    <section {...props} className={cn("min-w-0 rounded-[1.65rem] border border-white/5 bg-[#1c1c20] p-5 sm:p-6", className)}>
      {children}
    </section>
  );
}
