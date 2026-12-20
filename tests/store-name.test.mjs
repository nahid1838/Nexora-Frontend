import test from "node:test";
import assert from "node:assert/strict";
import { saveStoreName, takeStoreName } from "../src/features/sellers/storeNameDraft.ts";

test("the seller banner hands off a store name once, scoped to this tab and buyer", t => {
  const storage = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
    getItem: key => storage.get(key),
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  } });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "sessionStorage", original);
    else delete globalThis.sessionStorage;
  });

  saveStoreName("  My studio  ");
  assert.equal(takeStoreName("buyer"), "My studio");
  assert.equal(takeStoreName("buyer"), undefined);
  saveStoreName("Private draft", "buyer");
  assert.equal(takeStoreName("other"), undefined);
  saveStoreName("Expired draft", "buyer");
  const later = Date.now() + 31 * 60 * 1000;
  t.mock.method(Date, "now", () => later);
  assert.equal(takeStoreName("buyer"), undefined);
});
