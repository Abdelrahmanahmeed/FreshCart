import { Api_url } from "../api";

export type LoginCredentials = {
  email: string;
  password: string;
};

export type LoginResponse = {
  message: string;
  token: string;
  user: {
    _id?: string;
    id?: string;
    name: string;
    email: string;
    role: string;
  };
};

export async function LoginUser(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  const response = await fetch(`${Api_url}/auth/signin`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to login");
  }

  return data;
}
