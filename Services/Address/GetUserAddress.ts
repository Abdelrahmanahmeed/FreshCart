import { Api_url } from "../api";
import type { Address } from "./types";

interface GetAddressResponse {
  status: string;
  message?: string;
  data: Address;
}

/** GET /api/v1/addresses/:id */
export async function getUserAddress(
  addressId: string,
  token: string
): Promise<Address> {
  const response = await fetch(`${Api_url}/addresses/${addressId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      token,
    },
    cache: "no-store",
  });

  const data = (await response.json()) as GetAddressResponse;

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch address");
  }

  return data.data;
}
