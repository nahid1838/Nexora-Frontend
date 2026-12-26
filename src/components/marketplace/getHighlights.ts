import { connection } from "next/server";
import { serverApi } from "@/lib/api/server";
import type { ApiResult } from "@/lib/api/client";
import type { ProductSummary } from "./ProductCard";

type Highlights = {
  trending: ProductSummary[];
  creators: { id: string; name: string; image: string | null; productCount: number }[];
  reviews: { id: string; reviewer: string; product: string; rating: number; comment: string }[];
};

export type HighlightsProps = { highlightsPromise: ReturnType<typeof getHighlights> };

export async function getHighlights() {
  await connection();
  try {
    const { data } = await serverApi.get<ApiResult<Highlights>>("/home");
    return data.data;
  } catch {
    return null;
  }
}
