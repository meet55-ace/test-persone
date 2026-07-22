import { getToken, clearStorage } from "./storage";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL!;

type RequestOptions = RequestInit & {
  auth?: boolean;
};

type ApiError = {
  error?: string;
  message?: string;
};

export async function api<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const token = getToken();

  const headers = new Headers(options.headers);

  // ✅ JSON request ho tabhi Content-Type set karo
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (options.auth !== false && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  let data: T | ApiError = {} as T;

  try {
    data = await response.json();
  } catch {
    data = {} as T;
  }

  if (!response.ok) {
    if (response.status === 401 && options.auth !== false) {
      clearStorage();

      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }

      throw new Error("Session expired. Please login again.");
    }

    const error = data as ApiError;

    throw new Error(
      error.error ||
      error.message ||
      `Request failed (${response.status})`
    );
  }

  return data as T;
}