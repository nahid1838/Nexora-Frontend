import test from "node:test";
import assert from "node:assert/strict";
import { afterLogin, returnPath } from "../src/lib/auth/return-path.ts";

test("only Buyers can return to purchase history and transaction details", () => {
  const root = "/dashboard/buyer/purchases";
  for (const path of [root, root + "/" + "a".repeat(24)]) {
    assert.equal(afterLogin(path, "Buyer"), path);
    assert.equal(afterLogin(path, "Seller"), "/dashboard/seller");
    assert.equal(returnPath(path + "?buyerId=other"), "/");
  }
  assert.equal(returnPath(root + "/invalid"), "/");
});

test("only Buyers resume exact product actions after login", () => {
  const id = "b".repeat(24);
  for (const action of ["buy", "cart"]) {
    const path = "/purchase/" + action + "/" + id;
    assert.equal(afterLogin(path, "Buyer"), path);
    assert.equal(afterLogin(path, "Seller"), "/dashboard/seller");
    assert.equal(afterLogin(path, "Admin"), "/dashboard/admin");
    for (const suffix of ["?price=1", "/../admin", "#redirect", "%2f"]) {
      assert.equal(returnPath(path + suffix), "/");
    }
  }
  assert.equal(returnPath("/purchase/other/" + id), "/");
  assert.equal(returnPath("/purchase/cart/bad"), "/");
});

test("only Sellers resume valid product management paths", () => {
  const root = "/dashboard/seller/products";
  const id = "b".repeat(24);
  for (const path of [root, root + "/add", root + "/" + id, root + "/" + id + "/edit"]) {
    assert.equal(afterLogin(path, "Seller"), path);
    assert.equal(afterLogin(path, "Buyer"), "/dashboard/buyer");
    assert.equal(afterLogin(path, "Admin"), "/dashboard/admin");
  }
  assert.equal(returnPath(root + "/invalid/edit"), "/");
});

test("only the exact seller application return path is allowed", () => {
  assert.equal(returnPath("/become-a-seller"), "/become-a-seller");
  assert.equal(afterLogin("/become-a-seller", "Buyer"), "/become-a-seller#application");
  assert.equal(afterLogin("/become-a-seller//example.org", "Buyer"), "/dashboard/buyer");
});

test("login respects role boundaries and resumes Buyer checkout", () => {
  assert.equal(afterLogin(null, "Buyer"), "/dashboard/buyer");
  assert.equal(afterLogin("/", "Buyer"), "/dashboard/buyer");
  assert.equal(afterLogin("/checkout", "Buyer"), "/checkout");
  assert.equal(afterLogin("/cart", "Buyer"), "/cart");
  assert.equal(afterLogin("/cart", "Seller"), "/dashboard/seller");
  assert.equal(afterLogin("/checkout", "Seller"), "/dashboard/seller");
  assert.equal(afterLogin("/dashboard/admin", "Buyer"), "/dashboard/buyer");
  assert.equal(afterLogin("/dashboard/admin/users", "Admin"), "/dashboard/admin/users");
  assert.equal(afterLogin("/dashboard/admin/users", "Seller"), "/dashboard/seller");
  assert.equal(afterLogin("/dashboard/admin/sellers", "Admin"), "/dashboard/admin/sellers");
  assert.equal(afterLogin("/dashboard/admin/sellers", "Buyer"), "/dashboard/buyer");
  const product = "/dashboard/admin/products/" + "a".repeat(24);
  assert.equal(afterLogin(product, "Admin"), product);
  assert.equal(afterLogin(product, "Seller"), "/dashboard/seller");
  assert.equal(returnPath("/dashboard/admin/products/invalid"), "/");
  assert.equal(afterLogin("/profile", "Admin"), "/dashboard/admin/profile");
  assert.equal(afterLogin("//example.org", "Seller"), "/dashboard/seller");
});

test("only approved internal destinations survive login", () => {
  for (const path of ["/checkout", "/dashboard/buyer"]) assert.equal(returnPath(path), path);
  for (const path of [null, "//example.org", "https://example.org", "/api/auth/token", "/checkout/../api", "/%2fexample.org"]) {
    assert.equal(returnPath(path), "/");
  }
});
