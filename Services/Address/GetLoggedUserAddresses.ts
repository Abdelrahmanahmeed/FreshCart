import { Api_url } from "../api";
import type { Address, AddressesResponse } from "./types";

export type { Address, AddressPayload, AddressesResponse } from "./types";

/** GET /api/v1/addresses */
export async function getLoggedUserAddresses(
  token: string
): Promise<Address[]> {
  const response = await fetch(`${Api_url}/addresses`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    cache: "no-store",
  });

  const data = (await response.json()) as AddressesResponse;

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch addresses");
  }

  return Array.isArray(data.data) ? data.data : [];
}
