import { getSupabaseClient } from "./supabaseClient";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  code?: string;
  data?: Record<string, unknown> | null;

  constructor(
    message: string,
    status: number,
    code?: string,
    data?: Record<string, unknown> | null,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  token?: string | null;
  requireAuth?: boolean;
}

async function resolveAccessToken(
  explicitToken?: string | null,
): Promise<string | null> {
  if (explicitToken) return explicitToken;
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { body, token, requireAuth = false, headers, ...rest } = options;

  const accessToken = await resolveAccessToken(token);
  if (requireAuth && !accessToken) {
    throw new ApiError("You must be signed in to perform this action.", 401);
  }

  const finalHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(headers as Record<string, string> | undefined),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = (await response.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;

  if (!response.ok) {
    const message =
      (data && typeof data.error === "string" && data.error) ||
      `Request failed (${response.status})`;
    const code = data && typeof data.code === "string" ? data.code : undefined;
    throw new ApiError(message, response.status, code, data);
  }

  return data as T;
}
