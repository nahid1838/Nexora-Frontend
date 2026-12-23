import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import next from "next";

test("Buyer and Seller dashboards require the matching verified role", async t => {
  const api = createServer((request, response) => {
    const role = request.headers.cookie?.match(/fixture=(Admin|Buyer|Seller)/)?.[1];
    response.setHeader("Content-Type", "application/json");
    if (request.url.startsWith("/api/products/")) {
      if (request.url.endsWith("b")) response.statusCode = 404;
      return response.end(JSON.stringify({ data: { name: "Studio pack", thumbnail: "", seller: "Sample", effectivePrice: 4500 } }));
    }
    if (request.url.startsWith("/api/products?")) {
      return response.end(JSON.stringify({ data: [], meta: { total: 0 } }));
    }
    if (!role) response.statusCode = 401;
    const data = { id: "fixture", role, name: "Taylor Blake", image: null };
    response.end(JSON.stringify(request.url === "/api/auth/token" ? { token: "seller-test-token" } : { data }));
  });
  api.listen(0, "127.0.0.1");
  await once(api, "listening");
  t.after(() => api.close());
  process.env.API_ORIGIN = "http://127.0.0.1:" + api.address().port;

  const app = next({ dev: false });
  await app.prepare();
  t.after(() => app.close());
  const site = createServer(app.getRequestHandler());
  site.listen(0, "127.0.0.1");
  await once(site, "listening");
  t.after(() => site.close());
  const origin = "http://127.0.0.1:" + site.address().port;
  for (const action of ["buy", "cart"]) {
    const path = "/purchase/" + action + "/" + "a".repeat(24);
    for (const role of ["", "Admin", "Seller", "Buyer"]) {
      const headers = role ? { cookie: "fixture=" + role } : {};
      const response = await fetch(origin + path, { headers, redirect: "manual" });
      const html = await response.text();
      if (role === "Buyer") {
        assert.match(html, action === "buy" ? /Calculating your total/ : /Confirm this product/);
      } else {
        const redirect = response.headers.get("location") || html;
        assert.ok(redirect.includes(role ? "/unauthorized" : "/login?returnTo=" + encodeURIComponent(path)));
        assert.doesNotMatch(html, /Studio pack/);
      }
    }
  }
  const missing = await fetch(origin + "/purchase/cart/" + "b".repeat(24), { headers: { cookie: "fixture=Buyer" } });
  assert.match(await missing.text(), /no longer available/);
  for (const path of ["/cart", "/checkout", "/payment/pending?order=" + "a".repeat(24), "/dashboard/buyer", "/dashboard/buyer/profile",
    "/wishlist", "/dashboard/buyer/reviews", "/dashboard/buyer/purchases?page=2", "/dashboard/buyer/purchases/" + "a".repeat(24)]) {
    for (const role of ["", "Admin", "Seller", "Buyer"]) {
      const headers = role ? { cookie: "fixture=" + role } : {};
      const response = await fetch(origin + path, { headers, redirect: "manual" });
      const html = await response.text();
      assert.doesNotMatch(html, /seller-test-token|You’re signed in/);
      if (role !== "Buyer") {
        assert.match(response.headers.get("location") || html, role ? /\/unauthorized/ : /\/login/);
        assert.doesNotMatch(html, /Taylor Blake|Buyer navigation/);
      } else if (path === "/wishlist") {
        assert.match(html, /Loading wishlist/);
      } else if (path === "/dashboard/buyer/reviews") {
        assert.match(html, /Loading reviews/);
      } else if (path.startsWith("/dashboard/buyer/purchases")) {
        assert.match(html, /Loading purchases/);
        assert.match(html, path.includes("?") ? /My purchases/ : /Transaction details/);
      } else if (path.startsWith("/payment/")) {
        assert.match(html, /Checking your payment/);
      } else if (path === "/checkout") {
        assert.match(html, /Calculating your total/);
      } else if (path === "/cart") {
        assert.match(html, /Loading your cart/);
      } else {
        assert.match(html, /Buyer navigation/);
        assert.match(html, /Loading account details/);
        assert.match(html, path.endsWith("profile") ? /Buyer account/ : /New products will appear/);
      }
    }
  }
  const base = origin + "/dashboard/seller";

  const product = "/products/" + "a".repeat(24);
  for (const path of ["", "/profile", "/sales", "/earnings", "/reviews", "/products", "/products/add", product, product + "/edit"]) {
    for (const role of ["", "Admin", "Buyer", "Seller"]) {
      const headers = role ? { cookie: "fixture=" + role } : {};
      const response = await fetch(base + path, { headers, redirect: "manual" });
      const html = await response.text();
      assert.doesNotMatch(html, /seller-test-token/);
      if (role !== "Seller") {
        assert.match(response.headers.get("location") || html, role ? /\/unauthorized/ : /\/login/);
        assert.doesNotMatch(html, /Taylor Blake|Loading recent products|Seller navigation/);
        continue;
      }
      assert.match(html, /Seller navigation/);
      assert.match(html, /Add New Product/);
      assert.match(html, /Taylor Blake/);
      assert.match(html, /href="\/dashboard\/seller\/sales"/);
      assert.match(html, /href="\/dashboard\/seller\/earnings"/);
      if (path.startsWith("/products")) assert.match(html, /My products|Listing details|Loading product/);
      else if (path === "/sales") {
        assert.match(html, /Loading sales/);
        assert.match(html, />Sales</);
      } else if (path === "/earnings") {
        assert.match(html, /Loading earnings/);
        assert.match(html, />Earnings</);
      } else if (path === "/reviews") {
        assert.match(html, /Loading reviews/);
        assert.match(html, />Reviews</);
      } else if (path) {
        assert.match(html, /Back to overview/);
        assert.match(html, /Loading seller profile/);
        assert.match(html, /href="\/creators\/fixture"/);
      }
      else {
        assert.match(html, /Loading recent products/);
        assert.match(html, /Product approval/);
        assert.match(html, /Loading product counts/);
        assert.match(html, /Withdrawable balance is not tracked/);
        assert.match(html, /Search your six most recent products/);
      }
    }
  }
});
