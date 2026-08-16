export const FREE_SHIPPING_THRESHOLD = 500;
export const STANDARD_SHIPPING_FEE = 50;
export const EXPRESS_SURCHARGE = 50;

export function getBaseShippingFee(subtotal: number) {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export function getShippingFee(
  subtotal: number,
  option: "standard" | "express" = "standard"
) {
  const base = getBaseShippingFee(subtotal);
  return option === "express" ? base + EXPRESS_SURCHARGE : base;
}

export function amountToFreeShipping(subtotal: number) {
  return Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
}
