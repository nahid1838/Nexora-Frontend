import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import next from "next";

test("the homepage renders approved catalog results, empty data and errors separately", async t => {
  const products = Array.from({ length: 6 }, (_, index) => ({
    id: String(index + 1).padStart(24, "0"), name: "Test collection " + index,
    seller: "Studio", sellerId: "000000000000000000000002", category: "Icons", thumbnail: "https://i.ibb.co/test/art.webp",
    regular: 12000, effectivePrice: index ? 12000 : 8050, discountPrice: index ? null : 8050,
    ratingCount: index ? 0 : 7, averageRating: index ? null : 4.5,
  }));
  const paths = [];
  let homeRequests = 0;
  let mode = "products";
  const api = createServer((request, response) => {
    if (request.url.startsWith("/api/home")) {
      homeRequests++;
      response.writeHead(mode === "error" ? 503 : 200, { "Content-Type": "application/json" });
      const creators = products.slice(0, 5).map(product => ({
        id: product.id, name: "Example Studio " + product.id, image: null, productCount: 3,
      }));
      const reviews = products.slice(0, 4).map((product, index) => ({
        id: product.id, reviewer: "Reviewer " + index, product: product.name,
        rating: index + 2, comment: index ? "Clear instructions" : "Long feedback ".repeat(20),
      }));
      const data = mode === "products" ? { creators, trending: products.slice(0, 4), reviews }
        : { creators: [], trending: [], reviews: [] };
      response.end(JSON.stringify({ data }));
      return;
    }
    if (request.url === "/api/categories") {
      response.setHeader("Content-Type", "application/json");
      response.end(JSON.stringify({ data: [{ id: "1", name: "Icons", slug: "icons", productCount: 6 }] }));
      return;
    }
    if (request.url.startsWith("/api/creators/")) {
      const url = new URL(request.url, "http://localhost");
      const page = Number(url.searchParams.get("page"));
      const found = url.pathname.endsWith(products[1].id);
      const total = mode === "empty" ? 0 : 7;
      response.writeHead(mode === "error" ? 503 : found ? 200 : 404, { "Content-Type": "application/json" });
      response.end(JSON.stringify({
        data: {
          id: products[1].id, name: "Studio", image: null, description: "Independent icon designer",
          productCount: total, products: !total || page > 2 ? [] : page === 2 ? products.slice(0, 1) : products,
        },
        meta: { total, page, pageSize: 6, totalPages: Math.ceil(total / 6) },
      }));
      return;
    }
    if (request.url.startsWith("/api/products/")) {
      const found = request.url.endsWith(products[0].id);
      response.writeHead(mode === "error" ? 503 : found ? 200 : 404, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ data: {
        ...products[0], sellerId: products[1].id, shortDescription: "A small icon set",
        description: "Includes editable vector files.", tags: ["outline"], software: ["Figma"],
        previews: ["https://i.ibb.co/test/preview.webp"], updatedAt: "2026-10-10T10:00:00Z",
        file: { type: "zip", bytes: 1048576, key: "never-expose-this" },
      } }));
      return;
    }
    paths.push(request.url);
    response.writeHead(mode === "error" ? 503 : 200, { "Content-Type": "application/json" });
    const params = new URL(request.url, "http://localhost").searchParams;
    const page = Number(params.get("page"));
    const total = mode === "empty" ? 0 : params.get("q") === "large" ? 600 : 12;
    const totalPages = Math.ceil(total / 6);
    response.end(JSON.stringify({
      data: mode === "products" && page <= totalPages ? products : [],
      meta: { page, totalPages, total, pageSize: 6 },
    }));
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
  const home = async (query = "") => (await fetch("http://127.0.0.1:" + site.address().port + "/" + query)).text();
  const html = await home();
  assert.equal(homeRequests, 1);
  const reviews = html.match(/<section id="reviews"[^]*?<\/section>/)?.[0];
  assert.ok(reviews);
  assert.equal(reviews.match(/Verified purchase/g)?.length, 4);
  assert.match(reviews, /Reviewer 3/);
  assert.match(reviews, /Test collection 3/);
  assert.match(reviews, /5 out of 5 stars/);
  assert.match(reviews, /Clear instructions/);
  assert.match(reviews, /Read more/);
  const defaultPath = "/api/products?page=1&pageSize=6";
  assert.deepEqual(paths, [defaultPath]);
  const recent = html.match(/<section id="recent"[^]*?<\/section>/)?.[0];
  assert.ok(recent);
  assert.match(recent, /href="\/explore\?sort=recent#discover"/);
  assert.deepEqual(recent.match(/View Details for Test collection \d/g),
    products.slice(0, 4).map(product => "View Details for " + product.name));
  assert.equal(html.match(/<article /g)?.length, 14);
  assert.equal(html.match(/<del>/g)?.length, 3);
  assert.match(html, /৳80.5<\/strong><del>৳120<\/del>/);
  assert.match(html, /No ratings yet/);
  assert.match(html, /4.5 out of 5, 7 ratings/);
  assert.match(html, /View Details for Test collection 0/);
  assert.match(html, /role="search"/);
  assert.match(html, /category=icons#discover/);
  assert.match(html, /Trending <span>Products/);
  assert.match(html.replaceAll("<!-- -->", ""), /Featured <span>Creators/);
  assert.equal(html.match(/↗ Trending<\/span>/g)?.length, 4);
  assert.equal(html.match(/aria-label="Visit Store for /g)?.length, 5);
  assert.match(html, /href="\/explore\?sort=best#discover"/);
  assert.match(html, /href="\/creators"/);
  assert.match(html, /Example Studio/);
  assert.match(html, /aria-labelledby="trending-title"[^]*?View Details for Test collection 0/);
  assert.doesNotMatch(await home("?creatorPage=1"), /Show featured/);
  assert.match(await home("creators"), /Meet the/);
  await home("?sellerId=" + products[0].id);
  assert.ok(paths.includes(defaultPath + "&sellerId=" + products[0].id));
  await t.test("search restores the keyword and keeps it in category and shortcut links", async () => {
    const result = (await home("explore?q=%20A+%26+B%20&category=icons&page=2")).replaceAll("<!-- -->", "");
    assert.match(result, /name="q"[^>]*value="A &amp; B"/);
    assert.match(result, /Results for <strong>“A &amp; B”<\/strong>/);
    assert.match(result, /href="\/explore\?category=icons#discover"[^>]*>Clear search/);
    assert.match(result, /href="\/explore\?category=icons&amp;sort=best&amp;q=A\+%26\+B#discover"/);
    assert.match(result, /href="\/explore\?category=icons&amp;q=A\+%26\+B#discover"/);
    assert.ok(paths.includes("/api/products?page=2&pageSize=6&q=A+%26+B&category=icons"));
    assert.doesNotMatch(await home("explore?q=+++"), /Clear search/);
  });
  await t.test("Explore converts taka to poisha and retains combined filters in links", async () => {
    const result = await home("explore?q=design&category=icons&minPrice=0.29&maxPrice=85&rating=4.5&fileType=zip");
    assert.match(result, /aria-label="Filter products"/);
    assert.match(result, /minPrice=0.29&amp;maxPrice=85&amp;rating=4.5&amp;fileType=zip&amp;page=2/);
    assert.ok(paths.includes("/api/products?page=1&pageSize=6&q=design&category=icons&minPrice=29&maxPrice=8500&rating=4.5&fileType=zip"));
    const calls = paths.length;
    assert.match(await home("explore?minPrice=12&maxPrice=11"), /Minimum price cannot exceed maximum price/);
    assert.match(await home("explore?minPrice=0.001"), /Enter a valid price/);
    assert.match(await home("explore?fileType=pdf"), /Choose ZIP/);
    assert.equal(paths.length, calls);
  });
  await t.test("Explore restores each sort and preserves filters and sort across pages", async () => {
    for (const sort of ["recent", "best", "priceAsc", "priceDesc"]) {
      const result = await home("explore?q=studio&category=icons&onSale=true&sort=" + sort + "&minPrice=10");
      const select = result.match(/<select name="sort"[^]*?<\/select>/)?.[0];
      assert.ok(select?.includes('value="' + sort + '" selected=""'));
      assert.ok(paths.includes(defaultPath + "&q=studio&category=icons&onSale=true&sort=" + sort + "&minPrice=1000"));
      assert.ok(result.includes("onSale=true&amp;sort=" + sort + "&amp;minPrice=10&amp;page=2#discover"));
    }
    const fallback = await home("explore?sort=unsupported");
    assert.match(fallback, /value="recent" selected=""/);
    assert.equal(paths.at(-1), defaultPath);
  });
  await t.test("Explore keeps filters across pages and links to full details", async () => {
    const explore = (await home("explore?q=studio&category=icons")).replaceAll("<!-- -->", "");
    assert.match(explore, /<h1>Explore Products<\/h1>/);
    assert.match(explore, /12 products · 6 per page/);
    assert.match(explore, /Page 1 of 2/);
    assert.match(explore, /\/explore\?q=studio&amp;category=icons&amp;page=2#discover/);
    assert.ok(explore.includes('href="/products/' + products[0].id + '"'));
    assert.match(explore, /Quick preview of Test collection 0/);
    await home("explore?q=studio&category=icons&page=2");
    assert.ok(paths.includes("/api/products?page=2&pageSize=6&q=studio&category=icons"));
  });
  await t.test("Explore bounds page links and recovers stale URLs with the same filters", async () => {
    const middle = await home("explore?q=large&page=50");
    assert.match(middle, /aria-current="page">50</);
    assert.deepEqual([...middle.matchAll(/aria-label="Page (\d+)"/g)].map(match => match[1]), ["1", "49", "51", "100"]);
    const last = await home("explore?q=studio&page=2");
    assert.match(last, /rel="prev"/);
    assert.doesNotMatch(last, /rel="next"/);
    const stale = await home("explore?q=studio&sort=priceDesc&minPrice=10&page=99");
    assert.match(stale, /Page out of range/);
    assert.match(stale, /q=studio&amp;sort=priceDesc&amp;minPrice=10&amp;page=2#discover/);
    assert.doesNotMatch(stale, /No matching products/);
  });
  await t.test("product pages show public information and handle missing listings", async () => {
    const detail = (await home("products/" + products[0].id)).replaceAll("<!-- -->", "");
    assert.ok(detail.includes("/purchase/buy/" + products[0].id));
    assert.ok(detail.includes("/purchase/cart/" + products[0].id));
    for (const value of ["Test collection 0 | Nexora", "A small icon set", "Includes editable vector files.",
      "Figma", "outline", "4.5 out of 5", "1.00 MiB", "10 Oct 2026", "Show preview 2 of 2",
      "/creators/" + products[1].id, "Buy Now", "Add to Cart"]) assert.ok(detail.includes(value), value);
    assert.doesNotMatch(detail, /never-expose-this/);
    for (const id of ["invalid", products[2].id]) {
      const missing = await home("products/" + id);
      assert.match(missing, /Product not found/);
      assert.doesNotMatch(missing, /Includes editable/);
    }
  });
  const storePath = "creators/" + products[1].id;
  await t.test("creator pages link to public products and paginate within the same store", async () => {
    assert.ok(html.includes('href="/' + storePath + '"'));
    const first = await home(storePath);
    assert.match(first, /<h1>Studio<\/h1>/);
    assert.match(first, /Studio \| Nexora/);
    assert.match(first, /Independent icon designer/);
    assert.ok(first.includes("/" + storePath + "?page=2#listings"));
    assert.equal(first.match(/<article /g)?.length, 6);
    assert.ok(first.includes('href="/products/' + products[0].id + '"'));
    const second = await home(storePath + "?page=2");
    assert.equal(second.match(/<article /g)?.length, 1);
    assert.ok(second.includes("/" + storePath + "?page=1#listings"));
    assert.match(await home(storePath + "?page=3"), /View the first page/);
    assert.match(await home("creators/" + products[2].id), /Store not found/);
    assert.match(await home("creators/invalid"), /Store not found/);
  });
  paths.length = 0;
  mode = "empty";
  assert.match(await home(storePath), /No products yet/);
  const search = await fetch("http://127.0.0.1:" + site.address().port + "/?q=studio&category=icons");
  assert.match(await search.text(), /No matching products/);
  assert.deepEqual(paths.sort(), [defaultPath, defaultPath + "&q=studio&category=icons"]);
  const empty = await home();
  assert.match(empty, /No products yet/);
  assert.match(empty, /when verified buyers share their feedback/);
  assert.doesNotMatch(empty, /Verified purchase/);
  assert.match(empty, /New products will appear here once approved/);
  assert.match(empty, /after the first verified sales/);
  assert.match(empty, /once their first products are approved/);
  mode = "error";
  const retry = await home("explore?q=studio&sort=recent&page=2");
  assert.match(retry, /Try again/);
  assert.ok(paths.includes("/api/products?page=2&pageSize=6&q=studio&sort=recent"));
  assert.match(await home(storePath), /Store unavailable/);
  assert.match(await home("products/" + products[0].id), /Product details are unavailable/);
  const failure = await home();
  assert.match(failure, /Products are unavailable/);
  assert.match(failure, /Customer reviews are unavailable/);
  assert.match(failure, /Recently added products are unavailable/);
  assert.match(failure, /Trending products and creators are unavailable/);
});
