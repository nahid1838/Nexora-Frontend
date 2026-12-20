import assert from "node:assert/strict";
import test from "node:test";
import { productFilters, queueUrl } from "../src/features/admin/products/productFilters.ts";

test("Admin product links preserve the current page and status for each decision", () => {
  const id = "1".repeat(24);
  for (const status of ["Pending", "Approved", "Rejected", "Archived"]) {
    const filters = productFilters({ page: "2", status });
    assert.equal(queueUrl(filters, id), "/dashboard/admin/products/" + id + "?status=" + status + "&page=2");
    assert.equal(queueUrl(filters), "/dashboard/admin/products?status=" + status + "&page=2");
  }
  assert.equal(queueUrl(productFilters({ page: "-1", status: "Deleted" })), "/dashboard/admin/products");
});
