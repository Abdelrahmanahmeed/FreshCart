import { Api_url } from "../api";

export interface Subcategory {
  _id: string;
  name: string;
  slug: string;
  category: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Product {
  id: string;
  _id: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images: string[];
  ratingsQuantity: number;
  ratingsAverage: number;
  sold: number;
  createdAt: string;
  updatedAt: string;
  category: Category;
  brand: Brand;
  subcategory: Subcategory[];
}

export async function getAllProducts(): Promise<Product[]> {
  try {
    const response = await fetch(`${Api_url}/products`, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    const res = await response.json();
    return Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    console.error("Error fetching products:", err);
    return [];
  }
}
