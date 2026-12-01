"use client";
import { Building2, CreditCard, Palette, Wrench } from "lucide-react";

const CARDS: [typeof Palette, string, string][] = [
  [Palette, "Làm thiệp hộ", "Gửi ảnh và thông tin, chúng tôi làm thiệp hoàn chỉnh giúp bạn."],
  [CreditCard, "Gói & thanh toán", "Hỏi về gói Cao cấp, chuyển khoản, gia hạn, xuất hoá đơn."],
  [Wrench, "Lỗi khi soạn thiệp", "Không tải được ảnh, thiệp hiển thị lạ, quên mật khẩu…"],
  [Building2, "Doanh nghiệp / số lượng lớn", "Thiệp sự kiện, hội nghị, tri ân khách hàng cho công ty."],
];

/** Chọn nhanh chủ đề: điền sẵn chủ đề vào biểu mẫu liên hệ và cuộn tới biểu mẫu. */
export function TopicCards() {
  const pick = (t: string) => {
    window.dispatchEvent(new CustomEvent("contact-topic", { detail: t }));
    document.getElementById("lien-he-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {CARDS.map(([Icon, t, p]) => (
        <button key={t} type="button" onClick={() => pick(t)} className="card card-hover flex gap-3.5 p-4 text-left">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: "var(--soft)", color: "var(--accent)" }}><Icon size={18} /></span>
          <span><b className="block text-[15px]">{t}</b><span className="muted text-sm leading-snug">{p}</span></span>
        </button>
      ))}
    </div>
  );
}
