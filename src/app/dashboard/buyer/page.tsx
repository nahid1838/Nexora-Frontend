import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { requireMember } from "@/lib/auth/guard";
import { BuyerWelcome } from "@/features/buyers/BuyerWelcome";
import { BuyerAccount } from "@/features/buyers/BuyerAccount";
import { getCatalogPage } from "@/components/marketplace/getCatalogPage";
import { ProductCard } from "@/components/marketplace/ProductCard";

async function NewProducts() {
  const result = await getCatalogPage(1, { pageSize: "3" });
  if (!result) return (
    <form action="/dashboard/buyer" className="rounded-2xl bg-white p-6 text-sm">
      Products are unavailable right now. <button className="cursor-pointer font-bold text-red-700 underline">Try again</button>
    </form>
  );
  if (!result.products.length) return (
    <p className="rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-600">New products will appear here as creators publish them.</p>
  );
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {result.products.map(product => <ProductCard key={product.id} product={product} />)}
    </div>
  );
}

async function BuyerOverview() {
  const member = await requireMember("/dashboard/buyer", "Buyer");
  return (
    <>
      <BuyerWelcome name={member.name} />
      <BuyerAccount memberId={member.id} />
      <section aria-labelledby="latest-products">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 id="latest-products" className="text-xl font-bold tracking-tight sm:text-2xl">New on Nexora</h2>
          <Link href="/explore?sort=recent#discover" className="flex min-h-11 items-center gap-2 text-sm font-bold text-red-700 hover:underline">View all <ArrowRight size={16} /></Link>
        </div>
        <Suspense fallback={<p role="status" className="rounded-2xl bg-white p-6 motion-safe:animate-pulse">Loading products…</p>}>
          <NewProducts />
        </Suspense>
      </section>
    </>
  );
}

export default function BuyerPage() {
  return (
    <Suspense fallback={<p role="status" className="rounded-3xl bg-white p-6 motion-safe:animate-pulse">Loading overview…</p>}>
      <BuyerOverview />
    </Suspense>
  );
}
