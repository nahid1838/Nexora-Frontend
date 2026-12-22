// Used by next.config.ts and the server-only API client.
export function readApiOrigin(value = process.env.API_ORIGIN, environment = process.env.VERCEL_ENV) {
  const deployed = environment === "production" || environment === "preview";
  if (value === undefined && !deployed) return "http://localhost:5000";
  if (!value) throw new Error("Set API_ORIGIN to the Express HTTPS origin before deploying.");
  if (!URL.canParse(value)) throw new Error("Invalid API_ORIGIN.");
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol) || url.origin !== value) {
    throw new Error("API_ORIGIN must contain only the protocol, host and optional port.");
  }
  if (deployed && (url.protocol !== "https:" || /(^|\.)localhost\.?$|^127\.|^0\.0\.0\.0$|^\[::1\]$/.test(url.hostname))) {
    throw new Error("API_ORIGIN must use HTTPS and point to the deployed Express server.");
  }
  return value;
}
