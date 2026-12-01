import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { TEMPLATES, isTemplateHidden } from "@/lib/catalog";

/** /sitemap.xml: các trang công khai và trang xem từng mẫu thiệp. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url.replace(/\/$/, "");
  const now = new Date();
  const pages: [string, number][] = [
    ["", 1],
    ["/mau-thiep", 0.9],
    ["/bang-gia", 0.8],
    ["/tinh-nang", 0.7],
    ["/trinh-chieu", 0.7],
    ["/huong-dan", 0.6],
    ["/lien-he", 0.5],
    ["/chinh-sach", 0.3],
  ];
  return [
    ...pages.map(([path, priority]) => ({ url: `${base}${path}`, lastModified: now, changeFrequency: "weekly" as const, priority })),
    ...TEMPLATES.filter((t) => !isTemplateHidden(t)).map((t) => ({ url: `${base}/xem-mau/${t.id}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
