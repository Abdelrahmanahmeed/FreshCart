import { Api_url } from "../api";

export type UpdateUserDataPayload = {
  name: string;
  email: string;
  phone: string;
};

export type UpdateUserDataResponse = {
  message?: string;
  statusMsg?: string;
  user?: {
    _id?: string;
    name?: string;
    email?: string;
    phone?: string;
    role?: string;
  };
  errors?: Record<string, string[]> | string[];
};

export async function updateUserData(
  payload: UpdateUserDataPayload,
  token: string
): Promise<UpdateUserDataResponse> {
  const response = await fetch(`${Api_url}/users/updateMe/`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify(payload),
  });

  const data: UpdateUserDataResponse = await response.json();

  if (!response.ok || data.statusMsg === "fail") {
    const fieldError =
      data.errors && !Array.isArray(data.errors)
        ? Object.values(data.errors).flat()[0]
        : Array.isArray(data.errors)
          ? data.errors[0]
          : undefined;

    throw new Error(fieldError || data.message || "Failed to update profile");
  }

  return data;
}
