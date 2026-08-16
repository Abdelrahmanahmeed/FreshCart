import { Api_url } from "../api";
import type { Address, AddressPayload, AddressesResponse } from "./types";

export type { Address, AddressPayload };

/** POST /api/v1/addresses */
export async function addAddress(
  payload: AddressPayload,
  token: string
): Promise<Address[]> {
  const response = await fetch(`${Api_url}/addresses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as AddressesResponse;

  if (!response.ok) {
    throw new Error(data.message || "Failed to add address");
  }

  return Array.isArray(data.data) ? data.data : [];
}
