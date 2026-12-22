import assert from "node:assert/strict";
import test from "node:test";
import { listingBody, poisha, validateFile, prepareListing } from "../src/features/sellers/products/listing-form.ts";

test("large ZIPs go directly to storage and repeated metadata survives retries", async () => {
  const body = new FormData();
  const never = () => assert.fail("unexpected upload");
  assert.equal(await prepareListing(body, never), body);
  body.set("file", new File([new Uint8Array(4 * 1024 * 1024)], "small.zip"));
  assert.equal(await prepareListing(body, never), body);
  const file = new File([new Uint8Array(5 * 1024 * 1024)], "large.zip");
  body.set("file", file);
  body.append("tags", "a");
  body.append("tags", "b");
  const begin = async () => ({ uploadId: "fixture", url: "https://storage.example/upload" });
  await assert.rejects(prepareListing(body, begin, async () => new Response(null, { status: 403 })), /upload failed/);
  const fields = await prepareListing(body, begin, async (url, options) => {
    assert.equal(url, "https://storage.example/upload");
    assert.equal(options.method, "PUT");
    assert.equal(options.credentials, "omit");
    assert.equal(options.body.size, file.size);
    assert.deepEqual(options.headers, { "Content-Type": "application/zip" });
    return new Response();
  });
  assert.equal(fields.has("file"), false);
  assert.equal(fields.get("uploadId"), "fixture");
  assert.deepEqual(fields.getAll("tags"), ["a", "b"]);
  assert.ok(body.has("file"));
});

function form() {
  const input = new FormData();
  for (const key of ["name", "shortDescription", "description"]) input.set(key, "Title");
  input.set("categoryId", "a".repeat(24));
  input.set("regular", "12.15");
  input.set("tags", " art, design ");
  input.set("status", "Approved");
  return input;
}

test("BDT prices must map to positive, exact integer poisha", () => {
  assert.equal(poisha("1.15"), 115);
  assert.equal(poisha("0.01"), 1);
  for (const price of ["", "-1", "0", "1.005", "2e2", "9007199254740992"]) {
    assert.throws(() => poisha(price));
  }
  const input = form();
  input.set("discountPrice", "12.15");
  assert.throws(() => listingBody(input, 1), /below/);
});

test("create sends repeated tags, a required ZIP and no moderation fields", () => {
  const input = form();
  assert.throws(() => listingBody(input), /ZIP/);
  input.set("file", new File(["fixture"], "kit.zip"));
  input.set("discountPrice", "10.5");
  const body = listingBody(input);
  assert.equal(body.get("regular"), "1215");
  assert.equal(body.get("discountPrice"), "1050");
  assert.deepEqual(body.getAll("tags"), ["art", "design"]);
  assert.equal(body.has("status"), false);
  assert.equal(body.get("file").name, "kit.zip");
});

test("edits retain the original revision and ZIP and can clear optional fields", () => {
  const body = listingBody(form(), 3);
  assert.equal(body.get("revision"), "3");
  assert.equal(body.has("file"), false);
  assert.equal(body.get("discountPrice"), "");
  assert.equal(body.get("software"), "");
});

test("reject empty files, unsupported formats and oversized uploads", () => {
  assert.throws(() => validateFile(new File([], "empty.zip"), "zip"));
  assert.throws(() => validateFile(new File(["x"], "kit.rar"), "zip"));
  assert.throws(() => validateFile(new File(["x"], "kit.svg", { type: "image/svg+xml" }), "image"));
  for (const [kind, limit] of [["image", 2], ["zip", 5]]) {
    const size = limit * 1024 * 1024;
    const file = { size, name: kind === "zip" ? "kit.zip" : "image.png", type: "image/png" };
    validateFile(file, kind);
    assert.throws(() => validateFile({ ...file, size: size + 1 }, kind));
  }
});
