import "server-only";
import { readApiOrigin } from "@/lib/env/api-origin";
import { apiPath } from "@/lib/env/public";
import { createApiClient } from "./client";

export const serverApi = createApiClient(readApiOrigin() + apiPath);
