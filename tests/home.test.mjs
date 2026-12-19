import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import next from "next";

test("the production site serves the public market pages", async (t) => {
  const app = next({ dev: false });
  await app.prepare();
  t.after(() => app.close());

  // Ask the OS for a free port so the test can run alongside the dev server.
  const server = createServer(app.getRequestHandler());
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());

  const origin = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(origin + "/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  const html = await response.text();
  assert.match(html, /<h1[^>]*>.*?Nexora.*?<\/h1>/s);
  assert.match(html, /Discover\. Create\. Elevate\./);
  assert.match(html, /nexora-mark\.svg/);
  assert.equal(html.match(/<header\b/g)?.length, 1);
  assert.match(html, /aria-label="Nexora home"/);
  assert.match(html, /aria-current="page"[^>]*>Home<\/a>/);
  assert.match(html, /aria-label="Open navigation"/);
  assert.doesNotMatch(html, /href="\/(explore|become-a-seller)"/);
  assert.doesNotMatch(html, /<h1[^>]*>About Nexora/);

  await t.test("About renders its banner and audience sections without JavaScript", async () => {
    const page = await fetch(origin + "/about");
    assert.equal(page.status, 200);
    const about = await page.text();
    assert.equal(about.match(/<h1\b/g)?.length, 1);
    assert.match(about, /<h1>About Nexora<\/h1>/);
    assert.match(about, /aria-label="Breadcrumb"/);
    assert.match(about, /<h3>For buyers<\/h3>/);
    assert.match(about, /<h3>For creators<\/h3>/);
    assert.match(about, /90% of each verified sale/);
  });

  await t.test("Contact shows support availability and working account help without a submission form", async () => {
    const page = await fetch(origin + "/contact");
    assert.equal(page.status, 200);
    const contact = await page.text();
    assert.equal(contact.match(/<h1\b/g)?.length, 1);
    assert.match(contact, /<h1>Contact Nexora<\/h1>/);
    assert.match(contact, /Email and phone support aren’t available yet/);
    assert.match(contact, /<summary>Why can’t I sign in\?<\/summary>/);
    assert.match(contact, /href="\/login"/);
    assert.match(contact, /href="\/register"/);
    assert.doesNotMatch(contact, /<form\b|href="(?:mailto:|tel:|#?")/i);
  });

  await t.test("Privacy Policy identifies the draft and links to each section", async () => {
    const page = await fetch(origin + "/privacy-policy");
    assert.equal(page.status, 200);
    const privacy = await page.text();
    assert.equal(privacy.match(/<h1\b/g)?.length, 1);
    assert.match(privacy, /<h1>Privacy Policy<\/h1>/);
    assert.match(privacy, /Draft for review/);
    assert.match(privacy, /href="\/contact"/);

    const contents = privacy.match(/<nav[^>]* aria-label="On this page".*?<\/nav>/s);
    assert.ok(contents);
    const links = [...contents[0].matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
    const headings = [...privacy.matchAll(/<h2[^>]* id="([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(headings, ["account", "google", "sessions", "security", "retention"]);
    assert.deepEqual(links, headings);
  });

  for (const route of ["/login", "/register"]) {
    const page = await fetch(origin + route);
    assert.equal(page.status, 200);
    const markup = await page.text();
    assert.equal(markup.match(/<header\b/g)?.length, 1);
    assert.match(markup, /aria-label="Nexora home"/);
  }
});
