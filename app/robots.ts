import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/checkout",
          "/checkout/",
          "/orders",
          "/orders/",
          "/profile",
          "/profile/",
          "/wishlist",
          "/cart",
          "/login",
          "/register",
          "/forget-password",
          "/verify-reset-code",
          "/reset-password",
        ],
      },
    ],
    sitemap: `${siteConfig.url.replace(/\/$/, "")}/sitemap.xml`,
    host: siteConfig.url.replace(/\/$/, ""),
  };
}
