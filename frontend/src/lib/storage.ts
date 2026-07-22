const TOKEN_KEY = "token";
const USER_KEY = "user";

import type { User } from "@/types/user";



export const setToken = (token: string) => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const getToken = (): string | null => {
  if (typeof window === "undefined") return null;

  return localStorage.getItem(TOKEN_KEY);
};

export const removeToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

export const setUser = (user: User) => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const getUser = (): User | null => {
  if (typeof window === "undefined") return null;

  const user = localStorage.getItem(USER_KEY);

  return user ? (JSON.parse(user) as User) : null;
};

export const removeUser = () => {
  localStorage.removeItem(USER_KEY);
};

export const clearStorage = () => {
  removeToken();
  removeUser();
};