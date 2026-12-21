"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useRef, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileArchive, Images, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/client";
import { SellerCard } from "../dashboard/SellerCard";
import { categories, productsPath, publishImage, saveListing, type Product } from "./api";
import { fileStyle, ImagePicker, type Picture } from "./ImagePicker";
import { listingBody } from "./listing-form";

const field = "mt-2 block w-full rounded-xl border border-white/15 bg-[#26262b] p-3 text-base font-normal focus:border-[#ff858a]";

export function ProductForm({ memberId, product }: { memberId: string; product?: Product }) {
  const router = useRouter();
  const cache = useQueryClient();
  const categoryList = useQuery({ queryKey: ["seller", "categories"], queryFn: ({ signal }) => categories(signal), retry: false });
  const [thumbnail, setThumbnail] = useState<Picture[]>(product ? [product.thumbnail] : []);
  const [previews, setPreviews] = useState<Picture[]>(product?.previews ?? []);
  const [progress, setProgress] = useState("");
  const [formVersion, setFormVersion] = useState(0);
  const [error, setError] = useState("");
  const uploaded = useRef(new WeakMap<File, string>());
  const back = product ? productsPath + "/" + product.id : productsPath;

  // Next can keep a hidden page mounted. Clear the draft when leaving the form.
  function resetDraft(listing?: Product) {
    setFormVersion(value => value + 1);
    setThumbnail(listing ? [listing.thumbnail] : []);
    setPreviews(listing?.previews ?? []);
    setProgress("");
    setError("");
  }

  // Reuse published images when a later upload fails and the Seller retries.
  async function imageUrl(picture: Picture) {
    if (typeof picture === "string") return picture;
    const url = uploaded.current.get(picture) ?? await publishImage(memberId, picture);
    uploaded.current.set(picture, url);
    return url;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (progress) return;
    setError("");
    try {
      const body = listingBody(new FormData(event.currentTarget), product?.revision);
      if (!thumbnail.length || !previews.length) throw new Error("Add a thumbnail and at least one preview.");
      setProgress("Preparing thumbnail…");
      body.set("thumbnail", await imageUrl(thumbnail[0]));
      for (const [index, picture] of previews.entries()) {
        setProgress("Preparing preview " + (index + 1) + " of " + previews.length + "…");
        body.append("previews", await imageUrl(picture));
      }
      setProgress("Submitting for review…");
      const result = await saveListing(memberId, body, product?.id);
      setProgress("Submitted for review");
      void cache.invalidateQueries({ queryKey: ["seller", "products", memberId] });
      startTransition(() => {
        router.replace(productsPath + "/" + result.id);
        resetDraft(product ? result : undefined);
      });
    } catch (cause) {
      setProgress("");
      if (cause instanceof ApiError && cause.code === "STALE_PRODUCT") {
        setError("This product changed. Reload the page and review the latest version before editing.");
      } else if (cause instanceof ApiError && cause.fields) {
        setError(Object.entries(cause.fields).map(([name, message]) => name + " — " + message).join(" "));
      } else {
        setError(cause instanceof Error ? cause.message : "Couldn’t save the listing.");
      }
    }
  }

  return (
    <form key={formVersion} onSubmit={submit}>
      <fieldset disabled={!!progress} className="grid min-w-0 items-start gap-5 lg:grid-cols-[1.2fr_1fr]">
        <legend className="sr-only">Product submission</legend>
        <div className="min-w-0 space-y-5">
          <SellerCard className="grid gap-5 text-sm font-medium">
            <h2 className="text-lg font-semibold">Listing details</h2>
            {product?.rejectionReason && <p className="text-red-200 wrap-anywhere">Rejection reason · {product.rejectionReason}</p>}
            <label>Product name<input name="name" required maxLength={512} defaultValue={product?.name} className={field} /></label>
            {categoryList.data?.length ? (
              <label>Category
                <select required name="categoryId" className={field} defaultValue={product?.categoryId ?? ""}>
                  <option value="">Select an active category</option>
                  {categoryList.data.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
            ) : (
              <div role="status">{categoryList.isPending ? "Loading categories…" : (
                <>{categoryList.isError ? "Couldn’t load categories." : "No active categories."}
                  <Button variant="ghost" type="button" onClick={() => categoryList.refetch()}>Retry</Button></>
              )}</div>
            )}
            <label>Short description<textarea name="shortDescription" required maxLength={20000} rows={2}
              className={field} defaultValue={product?.shortDescription} /></label>
            <label>Full description<textarea name="description" required maxLength={20000} rows={6}
              className={field} defaultValue={product?.description} /></label>
            <label>Tags · separate with commas<input name="tags" required defaultValue={product?.tags.join(", ")} className={field} /></label>
            <label>Software (optional) · separate with commas<input name="software" defaultValue={product?.software.join(", ")} className={field} /></label>
          </SellerCard>
          <SellerCard className="grid gap-4 text-sm sm:grid-cols-2">
            <h2 className="text-lg font-semibold sm:col-span-2">Pricing in BDT</h2>
            <label>Regular price<input name="regular" required inputMode="decimal" className={field}
              defaultValue={product && product.regular / 100} placeholder="0.00" /></label>
            <label>Discount price (optional)<input name="discountPrice" inputMode="decimal" className={field}
              defaultValue={product?.discountPrice ? product.discountPrice / 100 : ""} placeholder="0.00" /></label>
          </SellerCard>
        </div>
        <div className="min-w-0 space-y-5">
          <SellerCard className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><Images className="text-[#ff858a]" />Public images</h2>
            <p className="text-sm text-[#b4b4be]">JPEG, PNG or WebP · Up to 2 MiB each. Images are published when you submit.</p>
            <ImagePicker label="Thumbnail" pictures={thumbnail} onChange={setThumbnail} />
            <ImagePicker multiple label="Previews (1–20)" pictures={previews} onChange={setPreviews} />
          </SellerCard>
          <SellerCard>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold"><FileArchive className="text-[#ff858a]" />Private download</h2>
            {product && <p className="mb-3 text-sm text-[#b4b4be]">Leave empty to keep ZIP version {product.file.version}.</p>}
            <label className="block text-sm">ZIP file · Up to 5 MiB
              <input name="file" type="file" accept=".zip" required={!product} className={fileStyle} />
            </label>
          </SellerCard>
          <SellerCard className="space-y-4 text-sm">
            <p className="leading-relaxed text-zinc-300">{product
              ? "Saving sends this listing back to Pending. It stays off the marketplace until an Admin approves it again."
              : "Your listing will be Pending until an Admin approves it."}</p>
            {error && <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-red-200 wrap-anywhere">{error}</p>}
            <div className="flex flex-wrap items-center gap-3">
              <Button disabled={!categoryList.data?.length || !!progress} type="submit"><Send />
                <span role="status">{progress || (product ? "Save and resubmit" : "Submit for review")}</span>
              </Button>
              {!progress && <Button asChild variant="ghost"><Link href={back} onNavigate={() => resetDraft(product)}>Cancel</Link></Button>}
            </div>
          </SellerCard>
        </div>
      </fieldset>
    </form>
  );
}
