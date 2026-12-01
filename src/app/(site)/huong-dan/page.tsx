import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CalendarClock, Crop, Heart, ImagePlus, LayoutTemplate, MessageCircle, Music2, PenLine, QrCode, Send, Sparkles, Users } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { Faq } from "@/components/home/Faq";

export const metadata: Metadata = { title: "Hướng dẫn", description: "Hướng dẫn từng bước tạo thiệp mời online, gửi link riêng cho khách và theo dõi xác nhận tham dự." };

const STEPS: { icon: typeof Send; h: string; time: string; p: string; tips: string[] }[] = [
  { icon: LayoutTemplate, h: "Chọn một mẫu thiệp", time: "1 phút", p: "Vào Mẫu thiệp, chọn dịp (cưới, sinh nhật, thôi nôi…), rồi lọc theo kiểu trang hoặc tông màu. Bấm “Xem mẫu” để mở thử như khách sẽ thấy.",
    tips: ["Đổi sang mẫu khác lúc nào cũng được, nội dung giữ nguyên.", "Mỗi mẫu có kiểu bìa và kiểu trang riêng, xem hết để chọn đúng gu."] },
  { icon: PenLine, h: "Điền thông tin", time: "3 phút", p: "Nhập tên, gia đình hai bên, giờ và địa điểm từng buổi. Khung điện thoại bên cạnh cập nhật ngay khi bạn gõ.",
    tips: ["Ngày âm lịch được tự tính.", "Dán link Google Maps để khách bấm chỉ đường."] },
  { icon: ImagePlus, h: "Thêm ảnh, nhạc và câu chuyện", time: "3 phút", p: "Tải ảnh bìa và album, bấm vào từng ảnh để căn vị trí và phóng to cho vừa khung. Chọn nhạc nền, kể vài cột mốc của hai bạn.",
    tips: ["Ảnh đầu tiên là ảnh bìa.", "Ảnh được tự thu nhỏ để thiệp mở nhanh trên 4G."] },
  { icon: QrCode, h: "Thêm mã mừng (tuỳ chọn)", time: "1 phút", p: "Nhập ngân hàng, số tài khoản và tên chủ tài khoản. Thiệp tự tạo mã VietQR để khách quét bằng ứng dụng ngân hàng.",
    tips: ["Tiền chuyển thẳng vào tài khoản của bạn.", "Thêm được hai tài khoản cho cô dâu và chú rể."] },
  { icon: Send, h: "Phát hành và gửi cho khách", time: "1 phút", p: "Bấm “Phát hành” để có đường link. Trong trang quản lý, nhập tên từng khách để tạo link riêng có lời mời đích danh.",
    tips: ["Gửi qua Zalo, Messenger hoặc tin nhắn.", "Sửa thiệp sau khi gửi vẫn giữ nguyên link."] },
  { icon: Users, h: "Theo dõi xác nhận và lời chúc", time: "Khi khách trả lời", p: "Trang quản lý cho biết ai sẽ đến, đi mấy người và hiện lời chúc khách gửi. Gói Cao cấp tải được danh sách ra Excel.",
    tips: ["Ẩn lời chúc không phù hợp chỉ bằng một nút.", "Số khách tham dự được cộng tự động."] },
];

const TIPS: { icon: typeof Send; h: string; p: string }[] = [
  { icon: Crop, h: "Dùng ảnh dọc, căn khuôn mặt", p: "Ảnh dọc hợp khung điện thoại nhất. Bấm vào ảnh để kéo khuôn mặt vào giữa hoặc một phần ba phía trên." },
  { icon: Sparkles, h: "Chọn kiểu trang hợp không khí", p: "Truyền thống đỏ vàng cho lễ gia tiên, Tối giản Hàn Quốc cho tiệc nhẹ nhàng, Vui nhộn cho thôi nôi." },
  { icon: Music2, h: "Nhạc nhẹ, không lời", p: "Nhạc bật khi khách mở thiệp; giai điệu nhẹ giúp khách đọc hết thiệp." },
  { icon: CalendarClock, h: "Ghi rõ từng buổi", p: "Lễ gia tiên và tiệc cưới tách thành hai buổi để khách biết nên đến buổi nào." },
  { icon: Heart, h: "Viết lời mời ngắn", p: "Hai, ba câu chân thành dễ đọc trên điện thoại hơn một đoạn dài." },
  { icon: Users, h: "Tạo link riêng cho khách quan trọng", p: "Ông bà, thầy cô, sếp: lời mời có tên riêng luôn được đón nhận hơn." },
];

const ZALO = [
  "Gửi link riêng của từng người thay vì một link chung, để thiệp ghi đúng tên.",
  "Kèm một câu nhắn ngắn: “Mời anh/chị dự đám cưới của em, chi tiết trong thiệp ạ”.",
  "Zalo tự hiện ảnh xem trước của thiệp, nên chọn ảnh bìa đẹp trước khi gửi.",
  "Gần ngày cưới, nhắn lại cho người chưa xác nhận trong danh sách.",
];

export default function Page() {
  return (
    <div className="container-x py-12 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Hướng dẫn</p>
        <h1 className="font-display mt-2 text-4xl font-bold sm:text-5xl">Tạo thiệp trong 10 phút</h1>
        <p className="muted mt-3">Sáu bước dưới đây. Bạn có thể lưu nháp và quay lại bất cứ lúc nào.</p>
        <nav className="toc mt-7" aria-label="Các bước">
          {STEPS.map((s, i) => <a key={s.h} href={`#buoc-${i + 1}`}>{i + 1}. {s.h}</a>)}
        </nav>
      </div>

      <ol className="timeline mx-auto mt-14 max-w-3xl">
        {STEPS.map((s, i) => (
          <Reveal as="li" key={s.h} id={`buoc-${i + 1}`} delay={i * 50} className="tl-item">
            <span className="tl-dot"><s.icon size={20} /></span>
            <div className="tl-card card">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold"><span className="muted mr-1.5 font-normal">Bước {i + 1}.</span>{s.h}</h2>
                <span className="pill" style={{ background: "var(--soft)", color: "var(--accent)" }}>{s.time}</span>
              </div>
              <p className="muted mt-2 text-[15px] leading-relaxed">{s.p}</p>
              <ul className="mt-3 flex flex-col gap-1.5 text-sm">
                {s.tips.map((t) => <li key={t} className="flex gap-2"><span style={{ color: "var(--accent)" }} aria-hidden="true">✓</span>{t}</li>)}
              </ul>
            </div>
          </Reveal>
        ))}
      </ol>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/mau-thiep" className="btn btn-primary btn-lg">Chọn mẫu và bắt đầu <ArrowRight size={18} /></Link>
      </div>

      <section className="mt-20 sm:mt-24" aria-labelledby="tips">
        <Reveal className="text-center">
          <p className="eyebrow">Mẹo hay</p>
          <h2 id="tips" className="font-display mt-2 text-3xl font-bold sm:text-4xl">Để thiệp đẹp hơn</h2>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TIPS.map((t, i) => (
            <Reveal key={t.h} delay={(i % 3) * 80} className="card card-hover flex gap-4 p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: "var(--soft)", color: "var(--accent)" }}><t.icon size={20} /></span>
              <div><h3 className="font-semibold">{t.h}</h3><p className="muted mt-1 text-sm leading-relaxed">{t.p}</p></div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-20 grid max-w-5xl items-center gap-8 sm:mt-24 md:grid-cols-[1fr_1.3fr]" aria-labelledby="zalo">
        <Reveal variant="left" className="zalo-card">
          <MessageCircle size={28} />
          <p className="font-semibold">Mời anh chị dự đám cưới của em ạ 💌</p>
          <span className="zalo-link">thiepmungonline.net/t/khoi-an?k=…</span>
          <small>Nhấn để mở thiệp mời</small>
        </Reveal>
        <div>
          <p className="eyebrow">Gửi thiệp</p>
          <h2 id="zalo" className="font-display mt-2 text-3xl font-bold">Gửi qua Zalo sao cho khéo</h2>
          <ul className="feat-list mt-6">
            {ZALO.map((z, i) => <Reveal as="li" key={z} delay={i * 70}><span className="zl-n">{i + 1}</span><span>{z}</span></Reveal>)}
          </ul>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-3xl sm:mt-24">
        <h2 className="font-display mb-6 text-center text-3xl font-bold">Câu hỏi thường gặp</h2>
        <Faq />
        <div className="card mt-10 flex flex-col items-center gap-3 p-8 text-center">
          <h3 className="text-lg font-semibold">Vẫn cần giúp đỡ?</h3>
          <p className="muted max-w-md text-sm">Chúng tôi có thể làm thiệp giúp bạn, hoặc hướng dẫn qua điện thoại nếu bạn gặp khó khăn.</p>
          <Link href="/lien-he" className="btn">Liên hệ hỗ trợ <ArrowRight size={16} /></Link>
        </div>
      </section>
    </div>
  );
}
