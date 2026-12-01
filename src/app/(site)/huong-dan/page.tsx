import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { Faq } from "@/components/home/Faq";

export const metadata: Metadata = { title: "Hướng dẫn", description: "Hướng dẫn từng bước tạo thiệp mời online, gửi link riêng cho khách và theo dõi xác nhận tham dự." };

const STEPS: { h: string; p: string; tips: string[] }[] = [
  { h: "Chọn một mẫu thiệp", p: "Vào Mẫu thiệp, lọc theo loại thiệp, phong cách, tông màu hoặc hiệu ứng. Bấm “Xem mẫu” để mở thử như khách sẽ thấy.",
    tips: ["Đổi sang mẫu khác cùng loại bất cứ lúc nào, nội dung vẫn giữ nguyên.", "Nhãn “Phổ biến” dựa trên số thiệp thật đã phát hành bằng mẫu đó."] },
  { h: "Điền thông tin", p: "Trong trình soạn, nhập tên, gia đình hai bên, giờ và địa điểm từng lễ. Khung điện thoại bên cạnh cập nhật ngay khi bạn gõ.",
    tips: ["Ngày âm lịch được tự tính theo giờ Việt Nam.", "Dán link Google Maps để khách bấm chỉ đường."] },
  { h: "Thêm ảnh, nhạc và câu chuyện", p: "Tải ảnh bìa và album, chọn nhạc nền có sẵn (gói Cao cấp tải được bài của bạn), kể vài cột mốc của hai bạn.",
    tips: ["Ảnh đầu tiên được dùng làm ảnh bìa.", "Ảnh được tự thu nhỏ để thiệp mở nhanh trên 4G."] },
  { h: "Thêm mã mừng cưới (tùy chọn)", p: "Nhập ngân hàng, số tài khoản và tên chủ tài khoản. Thiệp tự tạo mã VietQR để khách quét bằng ứng dụng ngân hàng.",
    tips: ["Tiền chuyển thẳng vào tài khoản của bạn.", "Có thể thêm hai tài khoản cho cô dâu và chú rể."] },
  { h: "Phát hành và gửi cho khách", p: "Bấm “Phát hành” để có đường link. Trong trang quản lý, nhập tên từng khách để tạo link riêng có lời mời đích danh.",
    tips: ["Gửi qua Zalo, Messenger hoặc tin nhắn.", "Sửa thiệp sau khi gửi vẫn giữ nguyên link."] },
  { h: "Theo dõi xác nhận và lời chúc", p: "Trang quản lý cho biết ai sẽ đến, đi mấy người, và hiển thị lời chúc khách gửi. Gói Cao cấp tải được danh sách về máy (Excel).",
    tips: ["Ẩn lời chúc không phù hợp chỉ bằng một nút.", "Số khách tham dự được cộng tự động."] },
];

export default function Page() {
  return (
    <div className="container-x py-12 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Hướng dẫn</p>
        <h1 className="font-display mt-2 text-4xl font-bold sm:text-5xl">Tạo thiệp trong 10 phút</h1>
        <p className="muted mt-3">Làm theo sáu bước dưới đây. Bạn có thể lưu nháp và quay lại bất cứ lúc nào.</p>
      </div>
      <ol className="relative mx-auto mt-12 flex max-w-3xl flex-col gap-5">
        {STEPS.map((s, i) => (
          <Reveal as="li" key={s.h} delay={i * 60} className="card card-hover grid gap-4 p-6 sm:grid-cols-[64px_1fr]">
            <span className="step-num font-display text-5xl font-bold leading-none">{i + 1}</span>
            <div>
              <h2 className="text-lg font-semibold">{s.h}</h2>
              <p className="muted mt-1 text-[15px] leading-relaxed">{s.p}</p>
              <ul className="mt-3 flex flex-col gap-1.5 text-sm">
                {s.tips.map((t) => <li key={t} className="flex gap-2"><span style={{ color: "var(--accent)" }} aria-hidden="true">✓</span>{t}</li>)}
              </ul>
            </div>
          </Reveal>
        ))}
      </ol>
      <div className="mt-12 flex flex-wrap justify-center gap-3">
        <Link href="/mau-thiep" className="btn btn-primary btn-lg">Chọn mẫu và bắt đầu <ArrowRight size={18} /></Link>
        <Link href="/lien-he" className="btn btn-lg">Cần hỗ trợ?</Link>
      </div>
      <section className="mx-auto mt-20 max-w-3xl">
        <h2 className="font-display mb-6 text-center text-3xl font-bold">Câu hỏi thường gặp</h2>
        <Faq />
      </section>
    </div>
  );
}
