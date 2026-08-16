"use client";

import CartQtyControl from "@/components/CartQtyControl";

type AddToCartButtonProps = {
  productId: string;
  title?: string;
  price?: number;
  imageCover?: string;
  disabled?: boolean;
};

export default function AddToCartButton({
  productId,
  title,
  price,
  imageCover,
  disabled = false,
}: AddToCartButtonProps) {
  return (
    <CartQtyControl
      productId={productId}
      title={title}
      price={price}
      imageCover={imageCover}
      disabled={disabled}
      variant="button"
    />
  );
}
