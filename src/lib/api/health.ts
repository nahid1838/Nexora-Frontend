import type { AxiosInstance } from "axios";

// Health is the existing unwrapped endpoint. Regular API reads use ApiResult<T>.
export async function getHealth(client: AxiosInstance) {
  const { data } = await client.get<{ status: "ok" }>("/health");
  if (data?.status !== "ok") throw new Error("Unexpected health response.");
  return data;
}
