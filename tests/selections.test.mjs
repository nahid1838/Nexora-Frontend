import test from "node:test";
import assert from "node:assert/strict";
import { comparisonIds, toggleComparison } from "../src/features/selections/useComparison.ts";
import { afterLogin } from "../src/lib/auth/return-path.ts";

const [a, b, c, d] = ["a", "b", "c", "d"].map(letter => letter.repeat(24));

test("comparison keeps at most three distinct product IDs in selection order", () => {
  assert.deepEqual(comparisonIds([a, "other", b, a, c, d].join(",")), [a, b, c]);
  assert.deepEqual(comparisonIds(""), []);
});

test("comparison can remove, replace and clear without overwriting a full selection", () => {
  const storage = new Map();
  globalThis.localStorage = { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) };
  globalThis.window = new EventTarget();
  try {
    for (const id of [a, b, c]) assert.equal(toggleComparison(id), "");
    assert.match(toggleComparison(d), /three/);
    assert.equal(storage.get("nexora:compare"), [a, b, c].join(","));
    for (const id of [b, d, a, d, c]) assert.equal(toggleComparison(id), "");
    assert.equal(storage.get("nexora:compare"), "");
  } finally {
    delete globalThis.localStorage;
    delete globalThis.window;
  }
});

test("Buyer login accepts wishlist and local listing URLs only", () => {
  for (const path of ["/wishlist", "/products/" + a]) {
    assert.equal(afterLogin(path, "Buyer"), path);
    assert.equal(afterLogin(path, "Admin"), "/dashboard/admin");
    assert.equal(afterLogin(path + "?redirect=other", "Buyer"), "/dashboard/buyer");
  }
});
