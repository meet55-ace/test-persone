import { getToken, clearStorage } from "./storage";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

type RequestOptions = RequestInit & {
  auth?: boolean;
};

type ApiError = {
  error?: string;
  message?: string;
};

export async function api<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const token = getToken();

  const headers = new Headers(options.headers);

  // JSON requests
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  // Authentication
  if (options.auth !== false && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle 401 before trying to parse response
  if (response.status === 401 && options.auth !== false) {
    clearStorage();

    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }

    throw new Error("Session expired. Please login again.");
  }

  // No-content response
  if (response.status === 204) {
    return undefined as T;
  }

  let data: unknown = null;

  const contentType = response.headers.get("content-type");

  if (contentType?.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    try {
      data = await response.text();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const error = data as ApiError;

    throw new Error(
      error?.error ||
        error?.message ||
        `Request failed (${response.status})`,
    );
  }

  return data as T;
}