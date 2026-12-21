"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, ArrowLeft, Pencil } from "lucide-react";
import { ProductGallery } from "@/components/marketplace/ProductGallery";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ApiError } from "@/lib/api/client";
import { SellerCard } from "../dashboard/SellerCard";
import { archiveListing, productDetails, productsPath, type Product } from "./api";
import { ListingInfo } from "./ListingInfo";
import { ProductForm } from "./ProductForm";

function ArchiveAction({ memberId, product }: { memberId: string; product: Product }) {
  const router = useRouter();
  const cache = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function confirmArchive() {
    setBusy(true);
    setError("");
    try {
      await archiveListing(memberId, product);
      void cache.invalidateQueries({ queryKey: ["seller", "products", memberId] });
      setOpen(false);
      router.replace(productsPath);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Couldn’t archive this listing.");
      setBusy(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={value => { if (!busy) setOpen(value); }}>
      <SheetTrigger asChild><Button variant="secondary" disabled={busy}><Archive />Archive</Button></SheetTrigger>
      <SheetContent>
        <SheetTitle className="pr-10 text-xl font-bold">Archive product?</SheetTitle>
        <SheetDescription className="my-6 leading-relaxed text-zinc-300 wrap-anywhere">
          “{product.name}” will leave the marketplace and become read-only. Previous purchases are preserved.
          You can’t undo this action.
        </SheetDescription>
        {error && <p role="alert" className="mb-4 text-red-200">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <SheetClose asChild><Button variant="secondary" disabled={busy}>Cancel</Button></SheetClose>
          <Button disabled={busy} onClick={confirmArchive}>{busy ? "Archiving…" : "Confirm archive"}</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function ProductDetails({ memberId, id, edit = false }: { memberId: string; id: string; edit?: boolean }) {
  const query = useQuery({
    // An open form must keep its original revision, even if another tab edits the product.
    queryKey: ["seller", "products", memberId, id, edit],
    queryFn: ({ signal }) => productDetails(memberId, id, signal),
    retry: false, gcTime: 0, refetchOnWindowFocus: !edit, refetchOnReconnect: !edit,
  });
  const product = query.data;
  const missing = query.error instanceof ApiError && query.error.status === 404;
  const archived = product?.status === "Archived";

  return (
    <div className="space-y-5">
      <Link href={productsPath} className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white"><ArrowLeft size={18} />All products</Link>
      {query.isPending ? <SellerCard role="status">Loading product…</SellerCard> : query.isError || !product ? (
        <SellerCard role="alert">{missing ? "Product unavailable." : "Couldn’t load this product."}
          {!missing && <Button variant="secondary" onClick={() => query.refetch()}>Try again</Button>}
        </SellerCard>
      ) : edit && !archived ? (
        <ProductForm key={id + "-" + product.revision} memberId={memberId} product={product} />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
          <ProductGallery images={[...new Set([product.thumbnail, ...product.previews])]} name={product.name} />
          <SellerCard className="space-y-5">
            <ListingInfo product={product} />
            <p className="text-sm text-zinc-300 wrap-anywhere">
              Private {product.file.type} · {(product.file.bytes / 1024).toFixed(1)} KiB · Version {product.file.version}
            </p>
            {archived ? <p>This archived listing is read-only.</p> : (
              <>
                <p className="text-sm text-[#b4b4be]">{product.status === "Pending"
                  ? "Waiting for Admin review. Your product is hidden until approval."
                  : "Edits require another Admin review before the listing can appear publicly."}</p>
                <div className="flex flex-wrap gap-3">
                  <Button asChild><Link href={productsPath + "/" + id + "/edit"}><Pencil />Edit product</Link></Button>
                  <ArchiveAction memberId={memberId} product={product} />
                </div>
              </>
            )}
          </SellerCard>
          <SellerCard className="space-y-4 leading-relaxed text-zinc-300 wrap-anywhere lg:col-span-2">
            <h2 className="text-lg font-semibold text-white">About this product</h2>
            <p>{product.shortDescription}</p>
            <p className="whitespace-pre-wrap">{product.description}</p>
            <p>Tags · {product.tags.join(", ")}</p>
            {!!product.software.length && <p>Software · {product.software.join(", ")}</p>}
          </SellerCard>
        </div>
      )}
    </div>
  );
}
