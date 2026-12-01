// Icon minh hoạ cho các mục trong thiệp. Vẽ riêng (không lấy từ web khác), hai tông màu,
// tự đổi theo màu của mẫu: nét = --t-accent, điểm nhấn = --t-gold, nền tròn nhạt.
import type { CategoryId } from "@/lib/types";

export type IconName =
  | "rings" | "cake" | "rattle" | "ribbon" | "house" | "cheers"
  | "venue" | "calendar" | "story" | "album" | "rsvp" | "wishes" | "gift" | "dress";

/** Icon cho mục "Lời mời" theo loại thiệp. */
export const INVITE_ICON: Record<CategoryId, IconName> = {
  cuoi: "rings", sinhnhat: "cake", thoinoi: "rattle", khaitruong: "ribbon", tangia: "house", sukien: "cheers",
};

const P: Record<IconName, React.ReactNode> = {
  // Hai chiếc nhẫn lồng nhau, viên kim cương vàng
  rings: (<>
    <circle className="s" cx="25" cy="38" r="11" /><circle className="s" cx="39" cy="38" r="11" />
    <path className="g" d="M21 22l4-5h8l4 5-8 7z" /><path className="s thin" d="M21 22h16M25 17l4 5 4-5" />
  </>),
  // Bánh kem hai tầng, nến
  cake: (<>
    <rect className="s" x="16" y="34" width="32" height="14" rx="3" /><rect className="s" x="21" y="24" width="22" height="10" rx="3" />
    <path className="s thin" d="M16 41c4 3 8-3 12 0s8 3 12 0 6-1 8 0" /><path className="s" d="M32 24v-6" />
    <path className="g" d="M32 9c3 3 3 6 0 7-3-1-3-4 0-7z" />
  </>),
  // Lục lạc em bé
  rattle: (<>
    <circle className="s" cx="27" cy="27" r="11" /><path className="s" d="M35 35l12 12" /><circle className="g" cx="48.5" cy="48.5" r="3.5" />
    <circle className="g" cx="23" cy="25" r="2.2" /><circle className="g" cx="30" cy="30" r="2.2" /><circle className="g" cx="29" cy="22" r="1.6" />
  </>),
  // Dải ruy băng cắt khai trương
  ribbon: (<>
    <path className="s" d="M10 30h44" /><path className="g" d="M32 30l-9-7v14zM32 30l9-7v14z" /><circle className="s" cx="32" cy="30" r="2.5" />
    <path className="s" d="M30 33l-5 14M34 33l5 14" />
    <path className="s thin" d="M44 42l6 6M50 42l-6 6" />
  </>),
  // Ngôi nhà mới, cửa vàng
  house: (<>
    <path className="s" d="M14 31L32 16l18 15" /><path className="s" d="M19 27v20h26V27" />
    <rect className="g" x="28" y="35" width="8" height="12" rx="1.5" /><path className="s thin" d="M41 20v-5h4v8" />
  </>),
  // Hai ly rượu chạm nhau
  cheers: (<>
    <path className="s" d="M20 16h10l-1 12a4 4 0 0 1-8 0zM25 32v12M21 44h8" transform="rotate(-12 25 30)" />
    <path className="s" d="M34 16h10l-1 12a4 4 0 0 1-8 0zM39 32v12M35 44h8" transform="rotate(12 39 30)" />
    <path className="g" d="M32 9l1.5 3 3 .5-2.3 2 .6 3-2.8-1.6-2.8 1.6.6-3-2.3-2 3-.5z" />
  </>),
  // Ghim bản đồ có trái tim
  venue: (<>
    <path className="s" d="M32 51s-14-13-14-24a14 14 0 0 1 28 0c0 11-14 24-14 24z" />
    <path className="g" d="M32 33s-6-3.6-6-7.4a3 3 0 0 1 6-1.2 3 3 0 0 1 6 1.2c0 3.8-6 7.4-6 7.4z" />
  </>),
  // Tờ lịch có trái tim
  calendar: (<>
    <rect className="s" x="15" y="18" width="34" height="30" rx="4" /><path className="s" d="M15 27h34M23 14v8M41 14v8" />
    <path className="g" d="M32 43s-6-3.6-6-7.4a3 3 0 0 1 6-1.2 3 3 0 0 1 6 1.2c0 3.8-6 7.4-6 7.4z" />
  </>),
  // Cuốn sách mở có trái tim
  story: (<>
    <path className="s" d="M32 21c-5-4-12-4-18-2v26c6-2 13-2 18 2 5-4 12-4 18-2V19c-6-2-13-2-18 2zM32 21v26" />
    <path className="g" d="M24 33s-4-2.4-4-5a2 2 0 0 1 4-.8 2 2 0 0 1 4 .8c0 2.6-4 5-4 5z" />
    <path className="s thin" d="M36 28h8M36 33h8M36 38h6" />
  </>),
  // Máy ảnh
  album: (<>
    <rect className="s" x="13" y="22" width="38" height="25" rx="4" /><path className="s" d="M24 22l3-5h10l3 5" />
    <circle className="s" cx="32" cy="34" r="7" /><circle className="g" cx="32" cy="34" r="3" /><circle className="g" cx="45" cy="28" r="1.6" />
  </>),
  // Phong thư có dấu tích
  rsvp: (<>
    <rect className="s" x="13" y="20" width="38" height="26" rx="3" /><path className="s" d="M13 22l19 13 19-13" />
    <circle className="g" cx="45" cy="44" r="7" /><path className="p" d="M42 44l2 2 4-4" strokeWidth="2" fill="none" />
  </>),
  // Bong bóng lời chúc có trái tim
  wishes: (<>
    <path className="s" d="M14 20h36v20H28l-8 7v-7h-6z" />
    <path className="g" d="M32 35s-6-3.6-6-7.4a3 3 0 0 1 6-1.2 3 3 0 0 1 6 1.2c0 3.8-6 7.4-6 7.4z" />
  </>),
  // Bao lì xì / phong bì mừng
  gift: (<>
    <rect className="s" x="19" y="13" width="26" height="38" rx="3" /><path className="s" d="M19 22c8 6 18 6 26 0" />
    <circle className="g" cx="32" cy="27" r="5" /><path className="s thin" d="M27 38h10M27 43h10" />
  </>),
  // Móc treo áo (trang phục)
  dress: (<>
    <path className="s" d="M32 22a4 4 0 1 1 4-4M32 22v3L13 41h38L32 25" /><path className="g" d="M24 41l8 9 8-9z" />
  </>),
};

export function SecIcon({ name, size = 58 }: { name: IconName; size?: number }) {
  return (
    <svg className="inv-ico" viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <circle className="bg" cx="32" cy="32" r="31" />
      {P[name]}
    </svg>
  );
}

/**
 * Tiêu đề một mục: icon + số thứ tự + nhãn tiếng Anh + tiêu đề + hoạ tiết.
 * Mặc định chỉ hiện icon và tiêu đề; mỗi kiểu trang (skin-*) quyết định hiện thêm phần nào.
 */
export function SecHead({ icon, n, en, small, children }: { icon: IconName; n: number; en: string; small?: boolean; children: React.ReactNode }) {
  return (
    <div className="sh">
      <SecIcon name={icon} />
      <span className="sh-n" aria-hidden="true">{String(n).padStart(2, "0")}</span>
      <span className="sh-en" aria-hidden="true">{en}</span>
      {small ? <div className="inv-k">{children}</div> : <h2 className="inv-h">{children}</h2>}
      <span className="sh-orn" aria-hidden="true" />
    </div>
  );
}

/** Icon nhỏ trong nút (chỉ đường, thêm vào lịch). */
export function BtnIcon({ name }: { name: "map" | "cal" }) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === "map"
        ? <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>
        : <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></>}
    </svg>
  );
}
