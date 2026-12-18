// Used by next.config.ts and the server-only API client.
export function readApiOrigin(value = process.env.API_ORIGIN ?? "http://localhost:5000") {
  if (!URL.canParse(value)) throw new Error("Invalid API_ORIGIN.");
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol) || url.origin !== value) {
    throw new Error("API_ORIGIN must contain only the protocol, host and optional port.");
  }
  return value;
}
