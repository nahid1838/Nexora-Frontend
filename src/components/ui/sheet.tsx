"use client";

import type { ComponentProps } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

// shadcn/ui Sheet uses Radix for modal focus, Escape and trigger focus return.
export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetTitle = Dialog.Title;
export const SheetDescription = Dialog.Description;

type Props = ComponentProps<typeof Dialog.Content> & { side?: "left" | "right" };

export function SheetContent({ side = "right", className, children, ...props }: Props) {
  const reduced = useReducedMotion();
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm" />
      <Dialog.Content asChild {...props}>
        <motion.div
          initial={reduced ? false : { x: side === "left" ? "-100%" : "100%" }}
          animate={{ x: 0 }} transition={{ duration: .22, ease: "easeOut" }}
          className={cn("fixed inset-y-0 z-50 w-[92vw] max-w-md overflow-y-auto bg-[#1c1c20] p-6 text-white shadow-2xl outline-none",
            side === "left" ? "left-0 rounded-r-3xl" : "right-0 rounded-l-3xl", className)}>
          {children}
          <SheetClose aria-label="Close panel" className="absolute top-4 right-4 grid size-11 cursor-pointer place-items-center rounded-full bg-white/5 hover:bg-white/15 focus-visible:outline-[#ff7d82]">
            <X size={19} />
          </SheetClose>
        </motion.div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
