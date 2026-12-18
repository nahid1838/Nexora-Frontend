import axios from "axios";

export type ApiResult<T> = { data: T };
export type PaginatedResult<T> = ApiResult<T[]> & {
  meta: { total: number; page: number; pageSize: number; totalPages: number };
};

export class ApiError extends Error {
  status: number;
  code: string;
  requestId?: string;
  fields?: Record<string, string>;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function createApiClient(baseURL: string) {
  const client = axios.create({ baseURL, timeout: 10000, allowAbsoluteUrls: false });

  client.interceptors.response.use(undefined, (cause: unknown) => {
    if (axios.isCancel(cause)) throw cause;
    if (!axios.isAxiosError<{ error?: Partial<ApiError> }>(cause)) {
      throw new ApiError(0, "UNKNOWN", "Request failed.");
    }

    const status = cause.response?.status ?? 0;
    const body = cause.response?.data?.error;
    if (typeof body?.code !== "string" || typeof body.message !== "string") {
      throw new ApiError(status, "REQUEST_FAILED", "Could not complete the request.");
    }

    const error = new ApiError(status, body.code, body.message);
    if (typeof body.requestId === "string") {
      error.requestId = body.requestId;
    }
    if (body.fields && typeof body.fields === "object") {
      error.fields = Object.fromEntries(
        Object.entries(body.fields).filter(([, value]) => typeof value === "string"),
      );
    }
    throw error;
  });

  return client;
}
