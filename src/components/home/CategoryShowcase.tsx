import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, focusOf } from "@/lib/catalog";
import { photoImg, photoSrc } from "@/lib/photo";
import type { CategoryId } from "@/lib/types";
import { Reveal } from "@/components/site/Reveal";
import { TplCount } from "@/components/site/TplCount";

/** Ảnh đại diện, tên gọi và mô tả nhu cầu cho từng loại thiệp ở trang chủ. */
export const CAT_SHOW: Record<CategoryId, { title: string; desc: string; photo: string }> = {
  // Ảnh chọn đúng ngữ cảnh từng dịp; #y= đặt vị trí cắt để thấy trọn gương mặt trong thẻ dọc.
  cuoi: { title: "Thiệp cưới", desc: "Lễ gia tiên, tiệc cưới, mừng cưới qua mã QR", photo: "/mau/cuoi/10.jpg#x=50&y=30" },
  sinhnhat: { title: "Thiệp sinh nhật", desc: "Tiệc cùng bạn bè, gia đình, đồng nghiệp", photo: "/mau/sinhnhat/3.jpg#x=50&y=35" },
  thoinoi: { title: "Thôi nôi · đầy tháng", desc: "Mừng bé tròn tháng, tròn tuổi", photo: "/mau/thoinoi/4.jpg#x=50&y=40" },
  khaitruong: { title: "Khai trương", desc: "Cửa hàng, quán cà phê, văn phòng mới", photo: "/mau/khaitruong/3.jpg#x=50&y=30" },
  tangia: { title: "Tân gia", desc: "Mời ghé nhà mới, bữa cơm ấm cúng", photo: "/mau/tangia/12.jpg#x=45&y=45" },
  sukien: { title: "Sự kiện · tiệc", desc: "Tất niên, gala, hội nghị, tri ân khách hàng", photo: "/mau/sukien/9.jpg#x=50&y=50" },
};

/** Lưới loại thiệp ở trang chủ: thẻ cưới lớn, các dịp khác nhỏ hơn; bấm vào là tới thư viện đã lọc sẵn. */
export function CategoryShowcase() {
  return (
    <section className="container-x" aria-labelledby="cat-title">
      <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Chọn theo dịp</p>
          <h2 id="cat-title" className="font-display mt-2 text-3xl font-bold sm:text-4xl">Bạn đang chuẩn bị cho dịp nào?</h2>
        </div>
        <Link href="/mau-thiep" className="btn">Tất cả mẫu <ArrowRight size={16} /></Link>
      </Reveal>
      <div className="cat-grid">
        {CATEGORIES.map((c, i) => {
          const s = CAT_SHOW[c.id];
          return (
            <Reveal key={c.id} delay={i * 70} variant="zoom" className="cat-card">
              <Link href={`/mau-thiep?loai=${c.id}`} className="cat-link" aria-label={`${s.title}: xem mẫu`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoSrc(s.photo)} alt="" loading={i < 3 ? "eager" : "lazy"} style={photoImg(s.photo.includes("#") ? s.photo : focusOf(s.photo))} />
                <span className="cat-shade" aria-hidden="true" />
                <span className="cat-body">
                  <span className="cat-count"><TplCount cat={c.id} /> mẫu{c.id === "cuoi" && <span className="cat-pop">· phổ biến nhất</span>}</span>
                  <span className="cat-title">{s.title}</span>
                  <span className="cat-desc">{s.desc}</span>
                  <span className="cat-cta">Xem mẫu <ArrowRight size={15} /></span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
