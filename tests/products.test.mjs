import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import next from "next";

test("the homepage renders approved catalog results, empty data and errors separately", async t => {
  const products = Array.from({ length: 6 }, (_, index) => ({
    id: String(index + 1).padStart(24, "0"), name: "Test collection " + index,
    seller: "Studio", category: "Icons", thumbnail: "https://i.ibb.co/test/art.webp",
    regular: 12000, effectivePrice: index ? 12000 : 8050, discountPrice: index ? null : 8050,
    ratingCount: index ? 0 : 7, averageRating: index ? null : 4.5,
  }));
  let path;
  let mode = "products";
  const api = createServer((request, response) => {
    if (request.url === "/api/categories") {
      response.setHeader("Content-Type", "application/json");
      response.end(JSON.stringify({ data: [{ id: "1", name: "Icons", slug: "icons", productCount: 6 }] }));
      return;
    }
    path = request.url;
    response.writeHead(mode === "error" ? 503 : 200, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ data: mode === "products" ? products : [], meta: { totalPages: 1 } }));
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
  const home = async () => (await fetch("http://127.0.0.1:" + site.address().port)).text();
  const html = await home();
  assert.equal(path, "/api/products?page=1&pageSize=6");
  assert.equal(html.match(/<article /g)?.length, 6);
  assert.equal(html.match(/<del>/g)?.length, 1);
  assert.match(html, /৳80.5<\/strong><del>৳120<\/del>/);
  assert.match(html, /No ratings yet/);
  assert.match(html, /4.5 out of 5, 7 ratings/);
  assert.match(html, /View Details for Test collection 0/);
  assert.match(html, /role="search"/);
  assert.match(html, /category=icons#discover/);
  mode = "empty";
  const search = await fetch("http://127.0.0.1:" + site.address().port + "/?q=studio&category=icons");
  assert.match(await search.text(), /No matching products/);
  assert.equal(path, "/api/products?page=1&pageSize=6&q=studio&category=icons");
  assert.match(await home(), /No products yet/);
  mode = "error";
  assert.match(await home(), /Products are unavailable/);
});
