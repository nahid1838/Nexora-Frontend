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
