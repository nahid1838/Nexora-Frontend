export function purchasePath(path: string) {
  return /^\/(?:purchase\/(?:buy|cart)\/|payment\/pending\?order=)[a-f0-9]{24}$/.test(path)
    || path === "/dashboard/buyer/reviews" || /^\/dashboard\/buyer\/purchases(?:\/[a-f0-9]{24})?$/.test(path)
    || path === "/wishlist" || /^\/products\/[a-f0-9]{24}$/.test(path);
}

function sellerProducts(path: string) {
  return /^\/dashboard\/seller\/products(?:\/(?:add|[a-f0-9]{24}(?:\/edit)?))?$/.test(path);
}

function adminPage(path: string) {
  return /^\/dashboard\/admin\/(users|sellers|products(?:\/[a-f0-9]{24})?)$/.test(path);
}

// Only routes owned by Nexora can receive a post-login redirect.
export function returnPath(value: string | null) {
  if (value && (value === "/cart" || adminPage(value) || sellerProducts(value) || purchasePath(value))) return value;
  if (!value || !/^\/(become-a-seller|profile|checkout|dashboard(?:\/(buyer|seller|admin)(?:\/profile)?)?)$/.test(value)) return "/";
  return value;
}

export function afterLogin(value: string | null, role: "Buyer" | "Seller" | "Admin") {
  const path = returnPath(value);
  if (role === "Admin" && adminPage(path)) return path;
  if (role === "Seller" && sellerProducts(path)) return path;
  const dashboard = "/dashboard/" + role.toLowerCase();
  if (path === "/become-a-seller") return path + "#application";
  if ((path === "/cart" || path === "/checkout" || purchasePath(path)) && role === "Buyer") return path;
  if (path === "/profile" || path === dashboard + "/profile") return dashboard + "/profile";
  return dashboard;
}
