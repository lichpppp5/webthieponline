import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, CreditCard } from "lucide-react";
import { ContactForm } from "@/components/site/ContactForm";
import { ContactChannels, ContactMeta } from "@/components/site/ContactChannels";
import { TopicCards } from "@/components/site/TopicCards";

export const metadata: Metadata = { title: "Liên hệ", description: "Liên hệ ThiepMungOnline: làm thiệp hộ, hỏi về gói và thanh toán, hỗ trợ khi soạn thiệp." };

const FAQ: [string, string][] = [
  ["Bao lâu thì được trả lời?", "Trong giờ làm việc chúng tôi trả lời trong ngày, thường chỉ vài giờ. Nhắn Zalo là nhanh nhất."],
  ["Làm thiệp hộ mất bao lâu?", "Thường trong 24 giờ sau khi nhận đủ ảnh và thông tin. Bạn được sửa không giới hạn trong 30 ngày."],
  ["Tôi quên mật khẩu thì sao?", "Ở trang Đăng nhập bấm “Quên mật khẩu”, hệ thống gửi email để đặt lại. Không nhận được email thì nhắn cho chúng tôi."],
];

export default function Page() {
  return (
    <div className="container-x py-12 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Liên hệ</p>
        <h1 className="font-display mt-2 text-4xl font-bold sm:text-5xl">Chúng tôi luôn sẵn lòng giúp</h1>
        <p className="muted mt-3">Cần làm thiệp hộ, hỏi về gói Cao cấp hay gặp lỗi khi soạn thiệp? Chọn chủ đề hoặc gửi tin nhắn, chúng tôi trả lời trong ngày làm việc.</p>
      </div>

      <div className="mx-auto mt-12 grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-8">
          <ContactChannels />
          <section aria-labelledby="topics">
            <h2 id="topics" className="mb-3 font-semibold">Bạn cần hỗ trợ về</h2>
            <TopicCards />
          </section>
          <ContactMeta />
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href="/huong-dan" className="card card-hover flex items-center gap-3 p-4"><BookOpen size={20} style={{ color: "var(--accent)" }} /><span className="flex-1"><b className="block text-[15px]">Hướng dẫn tạo thiệp</b><small className="muted">6 bước, khoảng 10 phút</small></span><ArrowRight size={16} className="muted" /></Link>
            <Link href="/bang-gia" className="card card-hover flex items-center gap-3 p-4"><CreditCard size={20} style={{ color: "var(--accent)" }} /><span className="flex-1"><b className="block text-[15px]">Bảng giá & thanh toán</b><small className="muted">So sánh các gói</small></span><ArrowRight size={16} className="muted" /></Link>
          </div>
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ContactForm />
        </div>
      </div>

      <section className="mx-auto mt-20 max-w-3xl" aria-labelledby="cfaq">
        <h2 id="cfaq" className="font-display mb-6 text-center text-3xl font-bold">Hỏi nhanh</h2>
        <div className="flex flex-col gap-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="faq-item card"><summary>{q}</summary><p className="muted">{a}</p></details>
          ))}
        </div>
      </section>
    </div>
  );
}
