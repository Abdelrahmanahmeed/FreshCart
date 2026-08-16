import { Api_url } from "../api";
import type { ShippingAddress } from "./CreateCashOrder";

export type OrderProduct = {
  _id: string;
  title?: string;
  imageCover?: string;
};

export type OrderCartItem = {
  count: number;
  _id: string;
  price: number;
  product: OrderProduct | string;
};

export type OrderUser = {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
};

export type Order = {
  _id: string;
  id?: string;
  taxPrice?: number;
  shippingPrice?: number;
  totalOrderPrice: number;
  paymentMethodType: string;
  isPaid: boolean;
  isDelivered: boolean;
  paidAt?: string;
  deliveredAt?: string;
  createdAt?: string;
  updatedAt?: string;
  user?: OrderUser | string;
  cartItems: OrderCartItem[];
  shippingAddress?: ShippingAddress;
};

export type OrdersListResponse = {
  results?: number;
  metadata?: {
    currentPage?: number;
    numberOfPages?: number;
    limit?: number;
    nextPage?: number;
  };
  data: Order[];
};

export type OrderResponse = {
  data: Order;
  message?: string;
};
