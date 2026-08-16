import { Api_url } from "../api";

export type ForgotPasswordResponse = {
  statusMsg: string;
  message: string;
};

export async function forgotPassword(
  email: string
): Promise<ForgotPasswordResponse> {
  const response = await fetch(`${Api_url}/auth/forgotPasswords`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const data: ForgotPasswordResponse = await response.json();

  if (!response.ok || data.statusMsg === "fail") {
    throw new Error(data.message || "Failed to send reset code");
  }

  return data;
}
