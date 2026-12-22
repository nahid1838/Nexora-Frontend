// Read-only checks against the public production aliases. Never send credentials.
const site = process.env.TEST_SITE_ORIGIN ?? "https://nexora-client-mocha.vercel.app";
const api = process.env.TEST_API_ORIGIN ?? "https://nexora-server-zeta.vercel.app";

async function check(label, url, expected, headers = {}) {
  try {
    const response = await fetch(url, {
      headers, redirect: "manual", signal: AbortSignal.timeout(15000),
    });
    const body = await response.json().catch(() => null);
    if (response.status !== 200 || body?.status !== expected) {
      throw new Error("expected HTTP 200 and " + expected + ", received HTTP " + response.status);
    }
    console.log("PASS", label);
  } catch (error) {
    console.error("FAIL", label, error.message);
    process.exitCode = 1;
  }
}

await check("Express", api + "/api/health", "ok");
await check("MongoDB", api + "/api/health/ready", "ready");
await check("SITE_ORIGIN", api + "/api/health", "ok", { Origin: site });
await check("Next.js API_ORIGIN rewrite", site + "/api/health", "ok");
