import { connection } from "next/server";
import { serverApi } from "@/lib/api/server";
import type { ApiResult } from "@/lib/api/client";
import type { ProductSummary } from "./ProductCard";

type Highlights = {
  trending: ProductSummary[];
  creators: { id: string; name: string; image: string | null; productCount: number }[];
  moreCreators: boolean;
  reviews: { id: string; reviewer: string; product: string; rating: number; comment: string }[];
};

export type HighlightsProps = { highlightsPromise: ReturnType<typeof getHighlights> };

export async function getHighlights(searchParams: PageProps<"/">["searchParams"]) {
  await connection();
  const { creatorPage } = await searchParams;
  const page = typeof creatorPage === "string" && /^[1-9]\d{0,6}$/.test(creatorPage) ? Number(creatorPage) : 0;
  try {
    const params = page ? { creatorPage: page } : {};
    const { data } = await serverApi.get<ApiResult<Highlights>>("/home", { params });
    return { ...data.data, page };
  } catch {
    return null;
  }
}
