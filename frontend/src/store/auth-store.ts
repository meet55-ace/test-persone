export interface AuthUser {
  id: number;
  email: string;
  user_name?: string;
  user_code?: string;
  first_name?: string;
  last_name?: string;
  user_type?: string;
  role: "admin" | "employee" | "pm" | "client" | string;
  employee_id: number | null;
  client_id?: number | null;
}

export const saveAuth = (token: string, user: AuthUser) => {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
};

export const getUser = (): AuthUser | null => {
  if (typeof window === "undefined") return null;

  const user = localStorage.getItem("user");

  return user ? JSON.parse(user) : null;
};

export const getToken = () => {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("token");
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};
