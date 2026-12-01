// Thông tin chung của website. Tên web sửa tại đây; liên hệ sửa trong /admin-ad/website.
export const SITE = {
  name: "ThiepMungOnline",
  /** Tên miền chính, hiện ở dòng thương hiệu cuối thiệp gói Miễn phí. */
  domain: "thiepmungonline.net",
  tagline: "Thiệp mời online cho mọi dịp vui",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  contact: {
    // Để trống: quản trị viên điền thông tin thật trong /admin-ad/website (ô trống sẽ không hiện ra ngoài).
    email: "",
    phone: "",
    hours: "",
    address: "",
  },
  social: { facebook: "", zalo: "", tiktok: "" },
};

// Bảng giá và gói nằm ở src/lib/plans.ts (quản trị viên sửa được trong /admin-ad/goi).
