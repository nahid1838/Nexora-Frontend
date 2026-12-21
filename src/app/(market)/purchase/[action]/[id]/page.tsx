import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { Checkout } from "@/features/checkout/Checkout";
import { price, type ProductSummary } from "@/components/marketplace/ProductCard";
import { ProductCover } from "@/components/marketplace/ProductPreview";
import { Button } from "@/components/ui/button";
import { serverApi } from "@/lib/api/server";
import { ApiError, type ApiResult } from "@/lib/api/client";
import { requireMember } from "@/lib/auth/guard";
import { purchasePath } from "@/lib/auth/return-path";
import { AddToCart } from "@/features/cart/AddToCart";

export const metadata = { title: "Your selection | Nexora", robots: { index: false } };
type Props = PageProps<"/purchase/[action]/[id]">;

async function Selection({ params }: Props) {
  const { action, id } = await params;
  const path = "/purchase/" + action + "/" + id;
  if (!purchasePath(path)) notFound();
  const member = await requireMember(path, "Buyer");
  if (action === "buy") return <Checkout memberId={member.id} productId={id} />;

  return <main className="mx-auto max-w-2xl px-4 py-12 text-zinc-950">
    <CartSelection id={id} path={path} memberId={member.id} />
  </main>;
}

async function CartSelection({ id, path, memberId }: { id: string; path: string; memberId: string }) {
  // Reload public availability after login. A GET must never add items or charge a Buyer.
  let product: ProductSummary;
  try {
    const response = await serverApi.get<ApiResult<ProductSummary>>("/products/" + id);
    product = response.data.data;
  } catch (error) {
    const missing = error instanceof ApiError && error.status === 404;
    return (
      <div role="alert" className="space-y-5 text-center">
        <h1 className="text-xl font-bold">{missing ? "This product is no longer available." : "Couldn’t load this product."}</h1>
        {missing ? <Button asChild><Link href="/explore">Explore products</Link></Button>
          : <form action={path}><Button>Try again</Button></form>}
      </div>
    );
  }

  return (
    <section className="space-y-5 rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-8">
      <h1 className="flex items-center gap-3 text-2xl font-bold">
        <ShoppingCart className="text-red-700" />Add to Cart
      </h1>
      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-zinc-100 p-4">
        <div className="relative grid h-24 w-32 place-items-center overflow-hidden rounded-xl bg-zinc-900 [&_img]:object-cover">
          <ProductCover src={product.thumbnail} sizes="128px" />
        </div>
        <div className="min-w-0 flex-auto wrap-anywhere">
          <h2 className="font-bold">{product.name}</h2>
          <p className="text-sm text-zinc-600">By {product.seller}</p>
          <p className="mt-2 font-semibold">{price(product.effectivePrice)}</p>
        </div>
      </div>
      <p className="text-sm leading-relaxed text-zinc-600">Confirm this product to add one digital license to your cart.</p>
      <AddToCart id={id} memberId={memberId} />
      <Button asChild><Link href={"/products/" + id}><ArrowLeft />Back to product</Link></Button>
    </section>
  );
}

export default function PurchasePage(props: Props) {
  return (
    <Suspense fallback={<p role="status">Checking your selection…</p>}><Selection {...props} /></Suspense>
  );
}
