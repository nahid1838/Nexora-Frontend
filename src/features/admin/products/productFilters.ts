export const statuses = ["All", "Pending", "Approved", "Rejected", "Archived"] as const;
export type ProductStatus = Exclude<typeof statuses[number], "All">;
export type Filters = { status: typeof statuses[number]; page: number };

export function productFilters(params: Record<string, string | string[] | undefined>): Filters {
  return {
    status: statuses.find(status => status === params.status) ?? "All",
    page: typeof params.page === "string" && /^[1-9]\d{0,6}$/.test(params.page) ? Number(params.page) : 1,
  };
}

export function queueUrl({ status, page }: Filters, id?: string) {
  const params = new URLSearchParams();
  if (status !== "All") params.set("status", status);
  if (page > 1) params.set("page", String(page));
  return "/dashboard/admin/products" + (id ? "/" + id : "") + (params.size ? "?" + params : "");
}
