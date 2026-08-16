import { Api_url } from "../api";
import type { RegisterFormData } from "@/schemas/register.schema";

export type SignupResponse = {
  message: string;
  token?: string;
  user?: {
    name: string;
    email: string;
    role: string;
  };
};

export async function registerUser(
  userData: RegisterFormData
): Promise<SignupResponse> {
  const response = await fetch(`${Api_url}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create account");
  }

  return data;
}
