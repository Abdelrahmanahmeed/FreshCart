import { Api_url } from "../api";

export type UpdatePasswordPayload = {
  currentPassword: string;
  password: string;
  rePassword: string;
};

export type UpdatePasswordResponse = {
  message?: string;
  token?: string;
  user?: {
    _id?: string;
    name?: string;
    email?: string;
    role?: string;
  };
  errors?: Record<string, string[]> | string[];
  statusMsg?: string;
};

export async function updatePassword(
  payload: UpdatePasswordPayload,
  token: string
): Promise<UpdatePasswordResponse> {
  const response = await fetch(`${Api_url}/users/changeMyPassword`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify(payload),
  });

  const data: UpdatePasswordResponse = await response.json();

  if (!response.ok || data.statusMsg === "fail") {
    const fieldError =
      data.errors && !Array.isArray(data.errors)
        ? Object.values(data.errors).flat()[0]
        : Array.isArray(data.errors)
          ? data.errors[0]
          : undefined;

    throw new Error(
      fieldError || data.message || "Failed to update password"
    );
  }

  return data;
}
