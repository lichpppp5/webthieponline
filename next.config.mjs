/** @type {import('next').NextConfig} */
const SECURITY = [
  // Trình duyệt luôn dùng HTTPS cho tên miền này trong 1 năm.
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  // Chính sách nội dung tối thiểu, không ảnh hưởng ảnh/nhạc/Google: cấm plugin, khoá thẻ <base>, chỉ cho gửi form về chính web, không cho trang khác nhúng.
  { key: "Content-Security-Policy", value: "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'; upgrade-insecure-requests" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
];
// Trang quản trị: không cho nhúng vào trang khác (chống clickjacking), không lưu bộ nhớ đệm, không lập chỉ mục.
const ADMIN = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Cache-Control", value: "no-store, max-age=0" },
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
];

const nextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY },
      { source: "/admin-ad", headers: ADMIN },
      { source: "/admin-ad/:path*", headers: ADMIN },
    ];
  },
};
export default nextConfig;
