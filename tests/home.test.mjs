import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import next from "next";

test("the production homepage serves Nexora HTML", async (t) => {
  const app = next({ dev: false });
  await app.prepare();
  t.after(() => app.close());

  // Ask the OS for a free port so the test can run alongside the dev server.
  const server = createServer(app.getRequestHandler());
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());

  const response = await fetch(`http://127.0.0.1:${server.address().port}/`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  const html = await response.text();
  assert.match(html, /<h1[^>]*>.*?Nexora.*?<\/h1>/s);
  assert.match(html, /Discover\. Create\. Elevate\./);
  assert.match(html, /nexora-mark\.svg/);
});
