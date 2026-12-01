"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SKINS, TPLMAP, samplePhotosFor, type Skin } from "@/lib/catalog";
import { photoBg } from "@/lib/photo";
import { useSettings } from "@/lib/useSettings";
import { themeStyle } from "@/components/invitation/theme";
import { SecHead } from "@/components/invitation/SecIcon";
import { Reveal } from "@/components/site/Reveal";

/** Mẫu đại diện cho từng kiểu trang: dùng mẫu thiệp cưới cho đồng bộ (riêng Vui nhộn trẻ em là thiệp sinh nhật bé). */
const SAMPLE: Partial<Record<Skin, string>> = {
  glass: "hong-nhung", opal: "ngoc-trai", coquette: "no-hong", classic: "nang-mai", minimal: "han-thanh", editorial: "bia-cuoi",
  lacquer: "hong-hy", luxe: "hoang-kim", vintage: "phim-xua", playful: "be-yeu",
};
const EVENT: Record<string, string> = { cuoi: "Tiệc Cưới", sinhnhat: "Tiệc Sinh Nhật", thoinoi: "Tiệc Thôi Nôi", khaitruong: "Lễ Khai Trương", tangia: "Tiệc Tân Gia", sukien: "Sự Kiện" };
const DESC: Partial<Record<Skin, string>> = {
  glass: "Nền ảnh mờ, thẻ kính trong suốt", opal: "Nền ngọc trai, ánh cầu vồng, chữ bạc", coquette: "Hồng pastel, nơ ruy băng, đường khâu", classic: "Giấy mịn, hoa văn, khung viền kép", minimal: "Nhiều khoảng trắng, chữ mảnh tinh tế",
  editorial: "Căn trái, đánh số mục như tạp chí", lacquer: "Khung sơn mài, dải lụa đỏ, chữ Hỷ", luxe: "Đen vàng, viền art-deco",
  vintage: "Giấy kraft, băng dính washi, vé mời", playful: "Khối màu pastel, bo tròn, vui mắt",
};

/** Xem trước thật một mục "Thời gian & địa điểm" theo từng kiểu trang (dùng chính CSS của thiệp). */
function SkinPreview({ skin }: { skin: Skin }) {
  const settings = useSettings();
  const t = TPLMAP[SAMPLE[skin]!];
  const photo = samplePhotosFor(t.id, settings)[1] || samplePhotosFor(t.id, settings)[0];
  return (
    <div className="skin-prev" aria-hidden="true">
      <div className={`inv skin-${skin} cat-${t.cat}${skin === "glass" ? " glass" : ""}`} style={themeStyle(t)}>
        {skin === "glass" && photo && <div className="skin-prev-bg"><div className="bd-ph" style={photoBg(photo)} /><div className="bd-tint" /></div>}
        <section className="inv-sec">
          <SecHead icon="venue" n={2} en="When & Where">Thời gian &amp; địa điểm</SecHead>
          <div className="inv-ev">
            <h4>{EVENT[t.cat]}</h4>
            <div className="when"><span className="side">18:00</span><span className="d">10</span><span className="side">Chủ Nhật</span></div>
            <div>Tháng 1 năm 2027</div>
            <div className="venue">Nhà hàng (ví dụ)</div>
            <div className="acts"><span className="inv-btn">Chỉ đường</span><span className="inv-btn fill">Xác nhận</span></div>
          </div>
        </section>
      </div>
    </div>
  );
}

export function SkinShowcase() {
  const list = SKINS.filter(([k]) => SAMPLE[k]);
  return (
    <section className="container-x mt-24" aria-labelledby="skin-title">
      <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{list.length} kiểu trang</p>
          <h2 id="skin-title" className="font-display mt-2 text-3xl font-bold sm:text-4xl">Mỗi mẫu một phong cách riêng</h2>
          <p className="muted mt-2 max-w-xl">Không chỉ bìa: cả phần thân thiệp được thiết kế khác nhau, từ tiêu đề, khung giờ tiệc tới nút bấm.</p>
        </div>
        <Link href="/mau-thiep" className="btn">Xem thư viện <ArrowRight size={16} /></Link>
      </Reveal>
      <div className="skin-grid">
        {list.map(([k, label], i) => (
          <Reveal key={k} delay={(i % 5) * 70} variant="zoom">
            <Link href={`/mau-thiep?kieu=${k}`} className="skin-card">
              <SkinPreview skin={k} />
              <span className="skin-card-body"><b>{label}</b><small className="muted">{DESC[k]}</small></span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
