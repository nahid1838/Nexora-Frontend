import { Suspense } from "react";
import { CreatorDirectory } from "@/components/marketplace/CreatorDirectory";

export const metadata = {
  title: "All Creators | Nexora",
  description: "Find independent creators and browse their digital products on Nexora.",
};

export default function CreatorsPage() {
  return (
    <main className="min-h-[75vh] bg-[#f8f8fa] pb-20 text-zinc-950">
      <header className="relative isolate overflow-hidden bg-[#0b0b0d] text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_90%_100%,#8d0b21,transparent_55%)]" />
        <div aria-hidden="true" className="absolute top-1/2 right-[13%] -z-10 hidden size-72 -translate-y-1/2 rotate-45 md:block">
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} style={{ inset: i * 22, transform: "rotate(" + i * 9 + "deg)" }}
              className="absolute rounded-[24%] border border-red-300/40 bg-linear-to-br from-[#f32c40] via-[#990018] to-[#260207] shadow-2xl" />
          ))}
        </div>
        <div className="mx-auto max-w-7xl px-5 pt-12 pb-20 sm:px-8 sm:pt-16 sm:pb-24">
          <p className="flex items-center gap-3 text-xs font-bold tracking-[.2em] uppercase">
            <span className="h-0.5 w-9 bg-red-500" />Creator directory
          </p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl">Meet the <span className="text-[#ff515c]">creators</span></h1>
          <p className="mt-4 max-w-md text-base leading-7 text-zinc-300">Explore independent stores and find the people behind your next digital project.</p>
        </div>
      </header>
      <Suspense fallback={<p role="status" className="p-12 text-center">Loading creators…</p>}>
        <CreatorDirectory />
      </Suspense>
    </main>
  );
}
