import assert from "node:assert/strict";
import test from "node:test";
import { paymentView } from "../src/features/checkout/payment-status.ts";
import { afterLogin, returnPath } from "../src/lib/auth/return-path.ts";

test("only a matching verified payment shows success", () => {
  const paid = { status: "Completed", paymentStatus: "Paid", paidAt: "2026-12-21T02:00:00Z" };
  assert.equal(paymentView(paid), "success");
  for (const change of [{ paidAt: null }, { paymentStatus: "Pending" }, { status: "On hold" }]) {
    assert.equal(paymentView({ ...paid, ...change }), "review");
  }
  const pending = { status: "Pending", paymentStatus: "Pending" };
  assert.equal(paymentView(pending), "pending");
  assert.equal(paymentView({ ...pending, canResume: true }), "open");
  for (const status of ["Failed", "Cancelled"]) {
    assert.equal(paymentView({ status, paymentStatus: status }), status.toLowerCase());
  }
});

test("sign-in returns only Buyers to a strictly validated order check", () => {
  const path = "/payment/pending?order=" + "a".repeat(24);
  assert.equal(afterLogin(path, "Buyer"), path);
  assert.equal(afterLogin(path, "Admin"), "/dashboard/admin");
  assert.equal(returnPath(path + "&next=/dashboard"), "/");
  assert.equal(returnPath(path.replace("pending", "success")), "/");
});
