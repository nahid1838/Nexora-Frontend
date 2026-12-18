// Only routes owned by Nexora can receive a post-login redirect.
export function returnPath(value: string | null) {
  if (!value || !/^\/(checkout|dashboard(?:\/(buyer|seller|admin))?)$/.test(value)) return "/";
  return value;
}
