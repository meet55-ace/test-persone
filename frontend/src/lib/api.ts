import { getToken, clearStorage } from "./storage";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL!;

type RequestOptions = RequestInit & {
  auth?: boolean;
};

export async function api(
  endpoint: string,
  options: RequestOptions = {}
) {
  const token = getToken();

  const headers = new Headers(options.headers);

  headers.set("Content-Type", "application/json");

  if (options.auth !== false && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  let data: any = {};

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      options.auth !== false
    ) {
      clearStorage();

      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }

      throw new Error("Session expired. Please login again.");
    }

    throw new Error(
      data.error ||
      data.message ||
      "Something went wrong."
    );
  }

  return data;
}