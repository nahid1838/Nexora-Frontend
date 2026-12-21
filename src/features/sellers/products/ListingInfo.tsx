import { price } from "@/components/marketplace/ProductCard";
import type { Listing } from "./api";

export function ListingInfo({ product }: { product: Listing }) {
  const rated = product.ratingCount > 0 && product.averageRating !== null;
  return (
    <div className="space-y-4 text-sm text-[#b4b4be] wrap-anywhere">
      <div className="flex flex-wrap items-center gap-2">
        <span data-status={product.status}
          className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold data-[status=Approved]:text-sky-200 data-[status=Pending]:text-amber-200 data-[status=Rejected]:text-[#ff858a]">
          {product.status}
        </span>
        <span>{product.category ?? "Uncategorized"}</span>
      </div>
      <h2 className="text-lg font-semibold text-white">{product.name}</h2>
      <p>Created {new Date(product.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</p>
      <dl className="grid grid-cols-3 gap-2 border-t border-white/10 pt-4 [&_dd]:mt-1 [&_dd]:font-semibold [&_dd]:text-white">
        <div><dt>Price</dt><dd>{price(product.effectivePrice)}
          {product.discountPrice !== null && <del className="block text-xs text-[#b4b4be]">{price(product.regular)}</del>}
        </dd></div>
        <div><dt>Sales</dt><dd>{product.totalSales}</dd></div>
        <div><dt>Rating</dt><dd>{rated ? product.averageRating?.toFixed(1) + " (" + product.ratingCount + ")" : "Unrated"}</dd></div>
      </dl>
      {product.rejectionReason && <p className="rounded-xl bg-red-500/10 p-3 text-red-200">Rejection reason · {product.rejectionReason}</p>}
    </div>
  );
}
