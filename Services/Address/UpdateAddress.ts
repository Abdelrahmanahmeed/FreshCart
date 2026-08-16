import { Api_url } from "../api";
import type { Address, AddressPayload, AddressesResponse } from "./types";

/** PUT /api/v1/addresses/:id */
export async function updateAddress(
  addressId: string,
  payload: AddressPayload,
  token: string
): Promise<Address[]> {
  const response = await fetch(`${Api_url}/addresses/${addressId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as AddressesResponse & {
    data?: Address[] | Address;
  };

  if (!response.ok) {
    throw new Error(data.message || "Failed to update address");
  }

  if (Array.isArray(data.data)) return data.data;
  return [];
}
