import assert from "node:assert/strict";
import { createApiClient } from "../src/lib/api/client.ts";
import { getHealth } from "../src/lib/api/health.ts";

const origin = process.env.TEST_SITE_ORIGIN ?? "http://localhost:3000";
const api = createApiClient(origin + "/api");
assert.deepEqual(await getHealth(api), { status: "ok" });
await assert.rejects(api.get("/missing"), { status: 404, code: "NOT_FOUND" });
console.log("Next.js → Express health and error checks passed.");
