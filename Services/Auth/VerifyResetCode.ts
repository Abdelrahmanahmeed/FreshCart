import { Api_url } from "../api";

export type VerifyResetCodeResponse = {
  status?: string;
  statusMsg?: string;
  message?: string;
};

export async function verifyResetCode(
  resetCode: string
): Promise<VerifyResetCodeResponse> {
  const response = await fetch(`${Api_url}/auth/verifyResetCode`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ resetCode }),
  });

  const data: VerifyResetCodeResponse = await response.json();

  const failed =
    !response.ok ||
    data.statusMsg === "fail" ||
    (data.status && data.status.toLowerCase() !== "success");

  if (failed) {
    throw new Error(data.message || "Invalid or expired reset code");
  }

  return data;
}
