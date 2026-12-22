import assert from "node:assert/strict";
import test from "node:test";
import { AxiosError } from "axios";
import { createApiClient, ApiError } from "../src/lib/api/client.ts";
import { getHealth } from "../src/lib/api/health.ts";
import { readApiOrigin } from "../src/lib/env/api-origin.ts";

test("API origins reject paths, credentials and invalid protocols", () => {
  for (const value of ["", "file:///tmp", "https://user:password@example.org", "http://example.org/api"]) {
    assert.throws(() => readApiOrigin(value), /API_ORIGIN/);
  }
});

test("Vercel builds require a deployed HTTPS backend while local development keeps its default", (t) => {
  const original = process.env.API_ORIGIN;
  t.after(() => {
    if (original === undefined) delete process.env.API_ORIGIN;
    else process.env.API_ORIGIN = original;
  });
  delete process.env.API_ORIGIN;
  assert.equal(readApiOrigin(undefined, "development"), "http://localhost:5000");
  for (const environment of ["preview", "production"]) {
    for (const origin of [undefined, "http://example.org", "https://localhost", "https://127.0.0.1", "https://[::1]"]) {
      assert.throws(() => readApiOrigin(origin, environment), /API_ORIGIN/);
    }
    const backend = "https://api.example.org";
    assert.equal(readApiOrigin(backend, environment), backend);
  }
});

test("typed client preserves request IDs and hides raw proxy errors", async () => {
  const client = createApiClient("/api");
  const error = { code: "NOT_FOUND", message: "Route not found.", requestId: "abc" };
  for (const data of [{ error }, "<html>private proxy details</html>"]) {
    client.defaults.adapter = async () => {
      throw new AxiosError("private", undefined, undefined, undefined, { status: 404, data });
    };
    await assert.rejects(getHealth(client), (cause) => {
      assert.ok(cause instanceof ApiError);
      assert.equal(cause.status, 404);
      assert.doesNotMatch(cause.message, /private/);
      assert.equal(cause.requestId, typeof data === "string" ? undefined : "abc");
      return true;
    });
  }
});
