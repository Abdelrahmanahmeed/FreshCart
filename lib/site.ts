export const siteConfig = {
  name: "FreshCart",
  description:
    "Shop groceries, fashion, electronics and more with fast delivery on FreshCart.",
  url: process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000",
  locale: "en_US",
};

export function absoluteUrl(path = "/") {
  const base = siteConfig.url.replace(/\/$/, "");
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
