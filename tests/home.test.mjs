import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import next from "next";

function checkSectionLinks(html, expectedIds) {
  const main = html.match(/<main\b.*?<\/main>/s)[0];
  const contents = main.match(/<nav[^>]* aria-label="On this page".*?<\/nav>/s);
  assert.ok(contents);
  const links = [...contents[0].matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  const headings = [...main.matchAll(/<h2[^>]* id="([^"]+)"/g)].map((match) => match[1]);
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
  await t.test("missing pages return 404 and offer working recovery links", async () => {
    const response = await fetch(origin + "/missing-page-check", { redirect: "manual" });
    assert.equal(response.status, 404);
    const markup = await response.text();
    assert.match(markup, /<h1>Page not found<\/h1>/);
    assert.match(markup, /href="\/"[^>]*>Back to home/);
    assert.match(markup, /href="\/contact"/);
    assert.doesNotMatch(markup, /Access restricted/);
  });

  await t.test("restricted access and session failures offer different recovery actions", async () => {
    const restricted = await (await fetch(origin + "/unauthorized")).text();
    assert.match(restricted, /<h1>Access restricted<\/h1>/);
    assert.match(restricted, />Sign out<\/button>/);
    const unavailable = await (await fetch(origin + "/unauthorized?reason=unavailable")).text();
    assert.match(unavailable, /We couldn’t check your session/);
    assert.match(unavailable, /href="\/dashboard"[^>]*>Retry<\/a>/);
  });

  const response = await fetch(origin + "/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /text\/html/);
  const html = await response.text();
  assert.match(html, /<h1[^>]*>Digital assets for/);
  assert.match(html, /href="\/explore"[^>]*>Explore Products/);
  assert.match(html, /marketplace-desk.webp/);
  assert.match(html, /Nexora marketplace/);
  await t.test("the seller banner points to the existing application and explains the seller share", () => {
    const banner = html.match(/<section[^>]*aria-labelledby="sell-title"[^>]*>(.*?)<\/section>/s)?.[1];
    assert.ok(banner);
    assert.match(banner, /90% of every verified sale/);
    assert.match(banner, /action="\/become-a-seller#application"/);
    assert.match(banner, /<label for="store-idea">Store name/);
    assert.match(banner, /<input[^>]*id="store-idea"[^>]*required[^>]*maxlength="80"/i);
    assert.match(banner, /Apply now/);
  });
  await t.test("Why Choose Nexora renders all four benefits without JavaScript", () => {
    const section = html.match(/<section[^>]*aria-labelledby="benefits-title"[^>]*>(.*?)<\/section>/s)?.[1];
    assert.ok(section);
    assert.equal(section.match(/<li\b/g)?.length, 4);
    for (const title of ["Secure purchases", "Instant access", "Seller tools", "Clear product details"]) {
      assert.ok(section.includes("<h3>" + title + "</h3>"));
    }
  });
  assert.match(html, /Discover\. Create\. Elevate\./);
  assert.match(html, /nexora-mark\.svg/);
  assert.equal(html.match(/<header\b/g)?.length, 1);
  assert.match(html, /aria-label="Nexora home"/);
  assert.match(html, /aria-current="page"[^>]*>Home<\/a>/);
  assert.match(html, /aria-label="Open navigation"/);
  assert.match(html, /action="\/explore#discover"/);
  const header = html.match(/<header\b.*?<\/header>/s)[0];
  assert.equal(header.match(/href="\/become-a-seller"/g)?.length, 2);
  assert.doesNotMatch(html, /<h1[^>]*>About Nexora/);

  await t.test("keyboard navigation targets exist and the drawer matches desktop navigation", () => {
    assert.match(html, /href="#market-content"[^>]*>Skip to content/);
    assert.match(html, /id="market-content" tabindex="-1"/);
    assert.match(html, /id="market-top" tabindex="-1"/);
    assert.match(header, /aria-controls="navigation-drawer" aria-expanded="false"/);
    assert.match(header, /<dialog[^>]*id="navigation-drawer"[^>]*aria-labelledby="drawer-title"/);
    assert.match(header, /id="drawer-title">Menu/);
    assert.match(header, /aria-label="Close navigation"/);

    const menus = header.match(/<nav aria-label="Main navigation".*?<\/nav>/gs);
    assert.equal(menus.length, 2);
    for (const menu of menus) {
      const paths = [...menu.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
      assert.deepEqual(paths, ["/", "/explore", "/become-a-seller"]);
      assert.match(menu, /Explore Products<\/a>/);
    }
  });

  await t.test("each information page has a Home breadcrumb and the correct page label", async () => {
    const pages = {
      "/about": "About",
      "/contact": "Contact",
      "/become-a-seller": "Become a Seller",
      "/privacy-policy": "Privacy Policy",
      "/terms-and-conditions": "Terms and Conditions",
    };
    for (const [route, label] of Object.entries(pages)) {
      const response = await fetch(origin + route);
      const markup = await response.text();
      const crumbs = markup.match(/<nav[^>]*aria-label="Breadcrumb".*?<\/nav>/gs);
      assert.equal(crumbs?.length, 1, route);
      assert.match(crumbs[0], /href="\/"[^>]*>Home<\/a>/);
      assert.ok(crumbs[0].includes('aria-current="page">' + label + '</span>'), route);
    }
  });

  await t.test("public pages share one footer with working links", async () => {
    const footer = html.match(/<footer\b.*?<\/footer>/s)[0];
    assert.match(footer, /nexora-mark\.svg/);
    assert.match(footer, /Discover\. Create\. Elevate\./);
    assert.ok(footer.includes("© " + new Date().getUTCFullYear() + " Nexora"));
    assert.match(html, /id="market-top"/);
    const links = [...footer.matchAll(/<a\b[^>]*href="([^"]*)"/g)].map(match => match[1]);
    assert.deepEqual(links, [
      "/", "/", "/explore", "/about", "/become-a-seller", "/privacy-policy",
      "/terms-and-conditions", "/contact", "#market-top",
    ]);

    for (const route of new Set(links.filter(link => link.startsWith("/")))) {
      const page = await fetch(origin + route, { redirect: "manual" });
      assert.equal(page.status, 200, route);
      const markup = await page.text();
      assert.equal(markup.match(/<footer\b/g)?.length, 1, route);
      assert.ok(markup.includes(footer), route);
    }
  });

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
    assert.match(terms, /Accounts and seller applications are available now\..*?are planned features\./);
    assert.match(terms, /admin approval to become sellers/);
    assert.match(terms, /verified sale.*?seller will earn 90%.*?Nexora will keep 10%/);
    assert.match(terms, /href="\/privacy-policy"/);
    assert.doesNotMatch(terms, /href="\/checkout"/);
    checkSectionLinks(terms, ["your-account", "products", "sellers", "purchases", "reviews"]);
  });

  await t.test("Become a Seller links to a session-gated application", async () => {
    const page = await fetch(origin + "/become-a-seller");
    assert.equal(page.status, 200);
    const seller = await page.text();
    assert.equal(seller.match(/<h1\b/g)?.length, 1);
    assert.match(seller, /<h1>Become a Seller<\/h1>/);
    assert.equal(seller.match(/aria-current="page"[^>]*>Become a Seller<\/a>/g)?.length, 2);
    assert.doesNotMatch(seller, /Applications are not open yet/);
    assert.match(seller, /href="#application"[^>]*>Seller application/);
    assert.match(seller, /id="application" tabindex="-1"/);
    assert.match(seller, /<h2[^>]* id="how-to-apply" tabindex="-1">How to apply<\/h2>/);
    assert.match(seller, /active Buyer account/);
    assert.match(seller, /admin reviews it/);
    assert.match(seller, /each verified sale/);
    assert.match(seller, /Seller share<\/dt><dd>90%<\/dd>/);
    assert.match(seller, /Platform commission<\/dt><dd>10%<\/dd>/);
    assert.doesNotMatch(seller, /<form\b|href="\/(apply|seller-applications)/);
  });

  for (const route of ["/login", "/register"]) {
    const page = await fetch(origin + route);
    assert.equal(page.status, 200);
    const markup = await page.text();
    assert.equal(markup.match(/<header\b/g)?.length, 1);
    assert.equal(markup.match(/<footer\b/g)?.length, 1);
    assert.match(markup, /aria-label="Nexora home"/);
  }
});
