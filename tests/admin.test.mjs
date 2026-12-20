import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import next from "next";

test("Admin routes check membership before rendering the themed workspace", async t => {
  const api = createServer((request, response) => {
    response.setHeader("Content-Type", "application/json");
    const role = request.headers.cookie?.match(/fixture=(Admin|Buyer|Seller)/)?.[1];
    if (!role) response.statusCode = 401;
    const data = { id: "fixture", role, name: "Taylor Blake", image: "https://lh3.googleusercontent.com/fixture" };
    response.end(JSON.stringify(request.url === "/api/auth/token" ? { token: "fixture-only-token" } : { data }));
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
  const base = "http://127.0.0.1:" + site.address().port + "/dashboard/admin";

  const detail = "/products/" + "a".repeat(24);
  for (const path of ["", "/profile", "/users", "/sellers", "/products", detail]) {
    for (const role of ["", "Buyer", "Seller", "Admin"]) {
      const cookie = role ? "fixture=" + role + "; nexora-admin-theme=dark" : "";
      const response = await fetch(base + path, { headers: { cookie }, redirect: "manual" });
      const html = await response.text();
      assert.doesNotMatch(html, /fixture-only-token/);
      if (role === "Admin") {
        assert.match(html, /data-theme="dark"/);
        assert.match(html, /Taylor Blake/);
        assert.match(html, /src="https:\/\/lh3\.googleusercontent\.com\/fixture"/);
        const expected = {
          "": /Loading marketplace statistics/, "/profile": /Account details/,
          "/users": /User directory/, "/sellers": /id="applications-title"/,
          "/products": /id="products-title"/, [detail]: /Loading product…/,
        };
        assert.match(html, expected[path]);
      } else {
        // A streamed redirect may appear in the response body.
        assert.match(response.headers.get("location") || html, role ? /\/unauthorized/ : /\/login/);
        assert.doesNotMatch(html, /lh3\.googleusercontent\.com\/fixture/);
        assert.doesNotMatch(html, /Taylor Blake|Loading marketplace statistics|Account details|User directory|id="applications-title"|id="products-title"|Loading product…/);
      }
    }
  }
});
