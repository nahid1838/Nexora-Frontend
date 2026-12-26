"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, ChevronDown, Search, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { browserApi } from "@/lib/api/browser";
import type { PaginatedResult } from "@/lib/api/client";

type Creator = { id: string; name: string; image: string | null; productCount: number };

const covers = [
  "from-rose-950 via-red-700 to-rose-400",
  "from-slate-950 via-slate-700 to-zinc-400",
  "from-indigo-950 via-violet-800 to-purple-400",
  "from-red-950 via-orange-700 to-amber-400",
];

function CreatorCard({ creator, index }: { creator: Creator; index: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.li initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : .3, delay: reduced ? 0 : (index % 4) * .05 }}>
      <Link href={"/creators/" + creator.id} prefetch={false}
        className="group flex h-full flex-col items-center overflow-hidden rounded-3xl border border-zinc-200 bg-white text-center shadow-sm hover:shadow-lg focus-visible:outline-2 focus-visible:outline-red-600 motion-safe:transition motion-safe:hover:-translate-y-1">
        <div aria-hidden="true" className={"relative h-24 w-full overflow-hidden bg-linear-to-tr " + covers[index % covers.length]}>
          <div className="absolute inset-0 bg-[repeating-radial-gradient(circle_at_90%_150%,transparent_0_16px,#ffffff30_17px_18px)]" />
        </div>
        <UserAvatar name={creator.name} image={creator.image} size={88}
          className="-mt-11 size-22 bg-zinc-900 text-2xl font-bold text-white ring-4 ring-white" />
        <h3 className="mt-4 px-5 text-xl font-bold wrap-anywhere">{creator.name}</h3>
        <p className="mt-1 mb-6 text-sm text-zinc-600">{creator.productCount} {creator.productCount === 1 ? "product" : "products"}</p>
        <span className="mt-auto flex w-full items-center justify-center gap-2 border-t border-zinc-100 py-4 text-sm font-semibold text-[#bd161e] group-hover:bg-rose-50">
          Visit store <ArrowUpRight size={17} aria-hidden />
        </span>
      </Link>
    </motion.li>
  );
}

export function CreatorDirectory() {
  const params = useSearchParams();
  const search = (params.get("q") ?? "").slice(0, 80);
  const order = params.get("sort");
  const sort = order === "products" || order === "newest" ? order : "popular";
  const rawPage = Number(params.get("page"));
  const page = Number.isSafeInteger(rawPage * 20) && Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const [input, setInput] = useState(search);
  useEffect(() => {
    const restore = () => setInput(new URLSearchParams(window.location.search).get("q")?.slice(0, 80) ?? "");
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  useEffect(() => {
    if (input === search) return;
    const timer = setTimeout(() => {
      const url = new URL(window.location.href);
      if (input) url.searchParams.set("q", input);
      else url.searchParams.delete("q");
      url.searchParams.delete("page");
      window.history.replaceState(null, "", url);
    }, 250);
    return () => clearTimeout(timer);
  }, [input, search]);

  function navigate(q: string, order: string, nextPage = 1) {
    setInput(q);
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (order !== "popular") next.set("sort", order);
    if (nextPage > 1) next.set("page", String(nextPage));
    const url = "/creators" + (next.size ? "?" + next : "");
    if (nextPage !== page && search === q && sort === order) {
      window.history.pushState(null, "", url);
      document.getElementById("directory")?.scrollIntoView();
    } else window.history.replaceState(null, "", url);
  }

  const query = useQuery({
    queryKey: ["creators", search, sort, page],
    enabled: input === search,
    queryFn: async ({ signal }) => {
      const result = await browserApi.get<PaginatedResult<Creator>>("/creators", {
        params: { q: search, sort, page }, signal,
      });
      return result.data;
    },
  });
  const { data: creators = [], meta } = query.data ?? {};
  const loading = query.isPending || input !== search;

  return (
    <section id="directory" aria-label="Browse creators" className="relative mx-auto -mt-10 max-w-7xl scroll-mt-24 px-5 sm:px-8">
      <div className="flex flex-col gap-3 rounded-3xl border border-zinc-200 bg-white p-3 shadow-lg shadow-black/5 sm:flex-row">
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl bg-zinc-100 px-4 focus-within:ring-2 focus-within:ring-red-600">
          <Search size={20} aria-hidden className="shrink-0 text-zinc-500" />
          <input aria-label="Search creators" placeholder="Search creators by name" maxLength={80}
            className="h-13 min-w-0 flex-1 bg-transparent outline-none" value={input}
            onChange={event => setInput(event.target.value)} />
          {input && <button aria-label="Clear search" className="p-2" onClick={() => navigate("", sort)}><X size={18} /></button>}
        </div>
        <div className="relative">
          <select aria-label="Sort creators" className="h-13 w-full cursor-pointer appearance-none rounded-2xl border border-zinc-200 bg-white pr-12 pl-5 text-sm font-semibold focus-visible:outline-red-600"
            value={sort} onChange={event => navigate(input, event.target.value)}>
            <option value="popular">Most popular</option>
            <option value="products">Most products</option>
            <option value="newest">Newest creators</option>
          </select>
          <ChevronDown aria-hidden size={18} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" />
        </div>
      </div>
      <h2 aria-live="polite" className="mt-10 mb-6 text-2xl font-bold tracking-tight">
        {search ? "Search results" : "All creators"}{" "}
        {!loading && meta && <span className="rounded-full bg-rose-100 px-3 py-1 align-middle text-sm text-red-800">{meta.total}</span>}
      </h2>
      {loading ? (
        <div role="status" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <span className="sr-only">Loading creators…</span>
          {[1,2,3,4].map(i => <div key={i} className="h-72 rounded-3xl bg-zinc-200 motion-safe:animate-pulse" />)}
        </div>
      ) : query.isError ? (
        <div role="alert">Couldn’t load creators. <Button onClick={() => query.refetch()}>Retry</Button></div>
      ) : !creators.length ? (
        <div className="rounded-3xl border border-zinc-200 bg-white px-5 py-14 text-center">
          <p className="mb-4 font-semibold">{page > 1 ? "No creators on this page." : search ? "No creators match your search." : "No stores have published products yet."}</p>
          {(search || page > 1) && <Button onClick={() => navigate("", sort)}>Show all creators</Button>}
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {creators.map((creator, index) => <CreatorCard key={creator.id} creator={creator} index={index} />)}
        </ul>
      )}
      {!loading && meta && meta.totalPages > 1 && creators.length > 0 && (
        <nav aria-label="Creator pages" className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm">
          <Button variant="secondary" disabled={page === 1} onClick={() => navigate(search, sort, page - 1)}>Previous</Button>
          Page {page} of {meta.totalPages}
          <Button disabled={page >= meta.totalPages} onClick={() => navigate(search, sort, page + 1)}>Next</Button>
        </nav>
      )}
    </section>
  );
}
