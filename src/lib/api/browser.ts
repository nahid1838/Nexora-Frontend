import { apiPath } from "@/lib/env/public";
import { createApiClient } from "./client";

export const browserApi = createApiClient(apiPath);
