export function searchKeyword(value: unknown) {
  return typeof value === "string" ? value.trim().slice(0, 120).trimEnd() : "";
}

// Changing the keyword or category always starts a new result set on page one.
export function searchUrl(query: string, filters: Record<string, string> = {}) {
  const params = new URLSearchParams(filters);
  const keyword = searchKeyword(query);
  if (keyword) params.set("q", keyword);
  else params.delete("q");
  params.delete("page");
  return "/explore" + (params.size ? "?" + params.toString() : "") + "#discover";
}
