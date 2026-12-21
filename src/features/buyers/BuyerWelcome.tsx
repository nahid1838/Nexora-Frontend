"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, CodeXml, Layers, PenTool, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";

function AssetStack() {
  const reduced = useReducedMotion();
  return (
    <div aria-hidden="true" className="relative mx-auto h-40 w-60 shrink-0 sm:scale-110 xl:mr-10 xl:scale-125">
      <div className="absolute -inset-28 rounded-full bg-[repeating-radial-gradient(circle,#ffffff18_0_1px,transparent_1px_19px)]" />
      <motion.div className="absolute inset-0 grid place-items-center"
        initial={reduced ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>
        <div className="absolute left-5 grid h-28 w-24 -rotate-[22deg] place-items-center rounded-2xl border border-white/30 bg-linear-to-br from-zinc-500 to-black shadow-xl">
          <CodeXml size={39} />
        </div>
        <div className="absolute right-5 grid h-28 w-24 rotate-[22deg] place-items-center rounded-2xl bg-linear-to-br from-white to-zinc-300 text-zinc-900 shadow-xl">
          <PenTool size={36} />
        </div>
        <motion.div className="relative grid h-32 w-28 -rotate-6 place-items-center rounded-2xl border border-red-300/60 bg-linear-to-br from-[#ff666b] via-[#db1623] to-[#830715] shadow-2xl shadow-black/60"
          animate={reduced ? {} : { y: [0, -10, 0] }} transition={{ duration: 3, ease: "easeInOut" }}>
          <Layers size={49} strokeWidth={1.6} />
        </motion.div>
        <Sparkles className="absolute top-0 right-1 text-red-200" />
      </motion.div>
    </div>
  );
}

export function BuyerWelcome({ name }: { name: string }) {
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const message = sessionStorage.getItem("auth-notice");
    if (!message) return;
    const frame = requestAnimationFrame(() => {
      sessionStorage.removeItem("auth-notice");
      setNotice(message);
    });
    const timer = window.setTimeout(() => setNotice(""), 4000);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, []);

  return (
    <section className="relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-[1.75rem] bg-[#101012] p-6 text-white shadow-xl shadow-zinc-900/10 sm:flex-row sm:p-9 xl:p-12">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_85%_80%,#941222,transparent_55%)]" />
      <div className="z-10 w-full min-w-0 flex-1">
        <p className="text-xs font-bold tracking-[.18em] text-red-200 uppercase">Your workspace</p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight wrap-anywhere xl:text-5xl">Welcome, {name.trim().split(/\s+/)[0]}!</h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-200 sm:text-base">Find templates, design tools and digital assets for your next project.</p>
        <Button asChild className="mt-6 focus-visible:outline-white!">
          <Link href="/explore">Explore products <ArrowUpRight /></Link>
        </Button>
      </div>
      <AssetStack />
      {notice && <p role="status" className="fixed right-4 bottom-5 left-4 z-30 mx-auto w-fit rounded-2xl bg-zinc-900 px-5 py-3 text-sm text-white shadow-lg">{notice}</p>}
    </section>
  );
}
