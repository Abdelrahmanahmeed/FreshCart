import { Api_url } from "../api";
import type { Product } from "../Prodcuts/GetAllProducts";

type GetProductsOptions = {
  brand?: string;
  keyword?: string;
};

function matchesKeyword(product: Product, keyword: string): boolean {
  const q = keyword.toLowerCase();
  const haystack = [
    product.title,
    product.description,
    product.brand?.name,
    product.category?.name,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(q);
}

export async function getProducts(
  options: GetProductsOptions = {}
): Promise<Product[]> {
  try {
    const params = new URLSearchParams();
    params.set("limit", "50");

    if (options.brand) {
      params.set("brand", options.brand);
    }

    // Demo API keyword filter is unreliable, so we filter locally after fetch.
    const url = `${Api_url}/products?${params.toString()}`;

    const response = await fetch(url, {
      next: { revalidate: 1800 },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch products");
    }

    const data = await response.json();
    const products = (Array.isArray(data.data) ? data.data : []).map(
      (product: Product) => ({
        ...product,
        id: product.id || product._id,
      })
    );

    const keyword = options.keyword?.trim();
    if (!keyword) return products;

    return products.filter((product: Product) =>
      matchesKeyword(product, keyword)
    );
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
}

export async function getBrandProducts(brandId: string): Promise<Product[]> {
  return getProducts({ brand: brandId });
}

export async function searchProducts(keyword: string): Promise<Product[]> {
  return getProducts({ keyword });
}
