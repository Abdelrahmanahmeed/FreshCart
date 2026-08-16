import { Api_url } from "../api";
import type { Address, AddressesResponse } from "./types";

/** DELETE /api/v1/addresses/:id */
export async function removeAddress(
  addressId: string,
  token: string
): Promise<Address[]> {
  const response = await fetch(`${Api_url}/addresses/${addressId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      token,
    },
  });

  const data = (await response.json()) as AddressesResponse;

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete address");
  }

  return Array.isArray(data.data) ? data.data : [];
}
