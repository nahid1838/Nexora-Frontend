import test from "node:test";
import assert from "node:assert/strict";
import { returnPath } from "../src/lib/auth/return-path.ts";

test("only approved internal destinations survive login", () => {
  for (const path of ["/checkout", "/dashboard/buyer"]) assert.equal(returnPath(path), path);
  for (const path of [null, "//example.org", "https://example.org", "/api/auth/token", "/checkout/../api", "/%2fexample.org"]) {
    assert.equal(returnPath(path), "/");
  }
});
