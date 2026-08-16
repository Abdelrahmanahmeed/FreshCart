import { Api_url } from "../api";

export type ResetPasswordResponse = {
  status?: string;
  statusMsg?: string;
  message?: string;
};

export async function resetPassword(
  email: string,
  newPassword: string
): Promise<ResetPasswordResponse> {
  const response = await fetch(`${Api_url}/auth/resetPassword`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      newPassword,
    }),
  });

  const data: ResetPasswordResponse = await response.json();

  const failed =
    !response.ok ||
    data.statusMsg === "fail" ||
    (data.status && data.status.toLowerCase() !== "success");

  if (failed) {
    throw new Error(data.message || "Failed to reset password");
  }

  return data;
}
