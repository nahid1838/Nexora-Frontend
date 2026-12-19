import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import next from "next";

function checkSectionLinks(html, expectedIds) {
  const contents = html.match(/<nav[^>]* aria-label="On this page".*?<\/nav>/s);
  assert.ok(contents);
  const links = [...contents[0].matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  const headings = [...html.matchAll(/<h2[^>]* id="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(headings, expectedIds);
  assert.deepEqual(links, headings);
}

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
  assert.doesNotMatch(html, /href="\/explore"/);
  assert.equal(html.match(/href="\/become-a-seller"/g)?.length, 2);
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

    checkSectionLinks(privacy, ["account", "google", "sessions", "security", "retention"]);
  });

  await t.test("Terms distinguish current accounts from planned marketplace rules", async () => {
    const page = await fetch(origin + "/terms-and-conditions");
    assert.equal(page.status, 200);
    const terms = await page.text();
    assert.equal(terms.match(/<h1\b/g)?.length, 1);
    assert.match(terms, /<h1>Terms and Conditions<\/h1>/);
    assert.match(terms, /Draft for review/);
    assert.match(terms, /Accounts are available now\..*?are planned features\./);
    assert.match(terms, /admin approval to become sellers/);
    assert.match(terms, /verified sale.*?seller will earn 90%.*?Nexora will keep 10%/);
    assert.match(terms, /href="\/privacy-policy"/);
    assert.doesNotMatch(terms, /href="\/(checkout|explore)"/);
    checkSectionLinks(terms, ["your-account", "products", "sellers", "purchases", "reviews"]);
  });

  await t.test("Become a Seller explains the process without accepting applications", async () => {
    const page = await fetch(origin + "/become-a-seller");
    assert.equal(page.status, 200);
    const seller = await page.text();
    assert.equal(seller.match(/<h1\b/g)?.length, 1);
    assert.match(seller, /<h1>Become a Seller<\/h1>/);
    assert.equal(seller.match(/aria-current="page"[^>]*>Become a Seller<\/a>/g)?.length, 2);
    assert.match(seller, /Applications are not open yet/);
    assert.match(seller, /href="#how-to-apply"[^>]*>See how to apply/);
    assert.match(seller, /<h2 id="how-to-apply" tabindex="-1">How to apply<\/h2>/);
    assert.match(seller, /active Buyer account/);
    assert.match(seller, /admin reviews it/);
    assert.match(seller, /each verified sale/);
    assert.match(seller, /Seller share<\/dt><dd>90%<\/dd>/);
    assert.match(seller, /Platform commission<\/dt><dd>10%<\/dd>/);
    assert.doesNotMatch(seller, /<form\b|href="\/(apply|seller-applications|explore)/);
  });

  for (const route of ["/login", "/register"]) {
    const page = await fetch(origin + route);
    assert.equal(page.status, 200);
    const markup = await page.text();
    assert.equal(markup.match(/<header\b/g)?.length, 1);
    assert.match(markup, /aria-label="Nexora home"/);
  }
});
