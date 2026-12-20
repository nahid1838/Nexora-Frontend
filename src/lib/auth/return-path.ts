const adminPages = ["/dashboard/admin/users", "/dashboard/admin/sellers"];

// Only routes owned by Nexora can receive a post-login redirect.
export function returnPath(value: string | null) {
  if (value && adminPages.includes(value)) return value;
  if (!value || !/^\/(become-a-seller|profile|checkout|dashboard(?:\/(buyer|seller|admin)(?:\/profile)?)?)$/.test(value)) return "/";
  return value;
}

export function afterLogin(value: string | null, role: "Buyer" | "Seller" | "Admin") {
  const path = returnPath(value);
  if (role === "Admin" && adminPages.includes(path)) return path;
  const dashboard = "/dashboard/" + role.toLowerCase();
  if (path === "/become-a-seller") return path + "#application";
  if (path === "/checkout" && role === "Buyer") return path;
  if (path === "/profile" || path === dashboard + "/profile") return dashboard + "/profile";
  return dashboard;
}
