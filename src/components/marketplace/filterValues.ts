export const filterNames = ["minPrice", "maxPrice", "rating", "fileType"] as const;
export const ratingOptions = ["5", "4.5", "4", "3", "2", "1"];
export const sortOptions = [
  { value: "recent", label: "Newest first" },
  { value: "best", label: "Best sellers" },
  { value: "priceAsc", label: "Price: low to high" },
  { value: "priceDesc", label: "Price: high to low" },
];

// Explore URLs use taka. Convert the decimal string exactly before calling Express.
function toPoisha(value: string) {
  if (!/^\d{1,14}(\.\d{1,2})?$/.test(value)) return NaN;
  const [whole, fraction = ""] = value.split(".");
  return Number(whole + fraction.padEnd(2, "0"));
}

export function catalogQuery(filters: Record<string, string>) {
  const params = { ...filters };
  for (const key of ["minPrice", "maxPrice"]) {
    if (!filters[key]) continue;
    const amount = toPoisha(filters[key]);
    if (!Number.isSafeInteger(amount)) return { error: "Enter a valid price in taka with up to two decimal places." };
    params[key] = String(amount);
  }
  if (params.minPrice && params.maxPrice && Number(params.minPrice) > Number(params.maxPrice)) {
    return { error: "Minimum price cannot exceed maximum price." };
  }
  if (params.rating && !ratingOptions.includes(params.rating)) return { error: "Choose a valid minimum rating." };
  if (params.fileType && params.fileType !== "zip") return { error: "Choose ZIP or any file type." };
  return { params };
}
