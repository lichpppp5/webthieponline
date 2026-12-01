import type { Metadata } from "next";
import { Studio } from "@/components/slideshow/Studio";

export const metadata: Metadata = { title: "Trình chiếu ảnh cưới", description: "Biến ảnh cưới thành video trình chiếu có nhạc, chuyển cảnh và chữ. Tải về MP4 để chiếu ở tiệc hoặc gửi bạn bè." };

export default function Page() {
  return <Studio />;
}
