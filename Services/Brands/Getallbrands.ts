import { Api_url } from "../api";

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

type BrandsResponse = {
  results?: number;
  data: Brand[];
};

export async function getBrands(): Promise<Brand[]> {
  try {
    // API default page size is 40, total brands ~54
    const [page1Res, page2Res] = await Promise.all([
      fetch(`${Api_url}/brands?limit=40&page=1`, {
        next: { revalidate: 3600 },
      }),
      fetch(`${Api_url}/brands?limit=40&page=2`, {
        next: { revalidate: 3600 },
      }),
    ]);

    if (!page1Res.ok) {
      throw new Error("Failed to fetch Brands");
    }

    const page1: BrandsResponse = await page1Res.json();
    const page2: BrandsResponse = page2Res.ok
      ? await page2Res.json()
      : { data: [] };

    return [...(page1.data ?? []), ...(page2.data ?? [])];
  } catch (error) {
    console.error("Error fetching Brands:", error);
    return [];
  }
}

export async function getBrandById(id: string): Promise<Brand | null> {
  try {
    const response = await fetch(`${Api_url}/brands/${id}`, {
      next: { revalidate: 60 },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error("Failed to fetch Brand");
    }

    return data.data ?? null;
  } catch (error) {
    console.error("Error fetching Brand:", error);
    return null;
  }
}
