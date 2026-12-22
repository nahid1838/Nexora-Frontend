// Use digits instead of floating point multiplication so 1.15 always becomes 115 poisha.
export function poisha(input: string) {
  const value = input.trim();
  const [whole, fraction = ""] = value.split(".");
  const amount = Number(whole + fraction.padEnd(2, "0"));
  if (!/^\d+(\.\d{1,2})?$/.test(value) || !Number.isSafeInteger(amount) || amount < 1) {
    throw new Error("Use a positive BDT price with up to two decimal places.");
  }
  return amount;
}

export function validateFile(file: File, kind: "image" | "zip") {
  const limit = kind === "image" ? 2 : 5;
  if (!file.size || file.size > limit * 1024 * 1024) {
    throw new Error(file.name + " must be nonempty and at most " + limit + " MiB.");
  }
  if (kind === "image" && !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Choose JPEG, PNG or WebP images.");
  }
  if (kind === "zip" && !/\.zip$/i.test(file.name)) throw new Error("Choose a ZIP file.");
}

export function listingBody(input: FormData, revision?: number) {
  const body = new FormData();
  const read = (key: string) => String(input.get(key) ?? "").trim();
  for (const key of ["name", "categoryId", "shortDescription", "description"]) {
    if (!read(key)) throw new Error("Complete all required listing details.");
    body.set(key, read(key));
  }
  const regular = poisha(read("regular"));
  body.set("regular", String(regular));
  if (read("discountPrice")) {
    const discount = poisha(read("discountPrice"));
    if (discount >= regular) throw new Error("Discount price must be below the regular price.");
    body.set("discountPrice", String(discount));
  } else if (revision) body.set("discountPrice", "");

  for (const key of ["tags", "software"]) {
    const labels = read(key).split(",").map(item => item.trim()).filter(Boolean);
    if (!labels.length && key === "tags") throw new Error("Add at least one tag.");
    if (labels.length > 50 || labels.some(item => item.length > 512)) {
      throw new Error("Use up to 50 " + key + " entries of 512 characters each.");
    }
    for (const label of labels) body.append(key, label);
    if (!labels.length && revision) body.set(key, "");
  }
  if (revision) body.set("revision", String(revision));
  const zip = input.get("file");
  if (zip instanceof File && zip.name) {
    validateFile(zip, "zip");
    body.set("file", zip);
  } else if (!revision) throw new Error("Include a private ZIP file.");
  return body;
}

type Ticket = { uploadId: string; url: string };

export async function prepareListing(body: FormData, begin: () => Promise<Ticket>, send = fetch) {
  const file = body.get("file");
  if (!(file instanceof File)) return body;
  validateFile(file, "zip");
  // Leave room for multipart fields below Vercel's request limit.
  if (file.size <= 4 * 1024 * 1024) return body;

  const { uploadId, url } = await begin();
  // Never forward Nexora cookies or bearer tokens to storage.
  const response = await send(url, {
    method: "PUT", body: file, headers: { "Content-Type": "application/zip" },
    credentials: "omit", redirect: "error", referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(120_000),
  });
  if (!response.ok) throw new Error("ZIP upload failed. Please try again.");

  const fields = new FormData();
  for (const [name, value] of body) {
    if (name !== "file") fields.append(name, value);
  }
  fields.set("uploadId", uploadId);
  return fields;
}
