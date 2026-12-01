// Thông tin chung của website. Sửa tại đây để đổi tên, liên hệ, bảng giá.
export const SITE = {
  name: "ThiepOnline",
  tagline: "Thiệp mời online cho mọi dịp vui",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  contact: {
    email: "lienhe@example.com", // TODO: thay bằng email thật
    phone: "0900 000 000", // TODO: thay bằng số thật
    hours: "Thứ Hai – Thứ Bảy, 8:00 – 18:00",
    address: "TP. Hồ Chí Minh",
  },
  social: { facebook: "", zalo: "", tiktok: "" },
};

// Bảng giá và gói nằm ở src/lib/plans.ts (quản trị viên sửa được trong /quan-tri/goi).
