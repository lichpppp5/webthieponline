import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** /robots.txt: không cho công cụ tìm kiếm lập chỉ mục trang quản trị, trang tài khoản và trang soạn thiệp. */
export default function robots(): MetadataRoute.Robots {
  const base = SITE.url.replace(/\/$/, "");
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/quan-tri", "/bang-dieu-khien", "/thiep/", "/soan-thiep/", "/tao-thiep", "/nang-cap/", "/dang-nhap"],
      // /t/<slug> (thiệp gửi khách) không chặn ở đây: trang có thẻ noindex, Google phải đọc được trang mới thấy thẻ đó.
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
