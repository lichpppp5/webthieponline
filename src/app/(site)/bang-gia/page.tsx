import Link from "next/link";
import type { Metadata } from "next";
import { PricingCards } from "@/components/site/PricingCards";
import { PlanCompare } from "@/components/site/PlanCompare";

export const metadata: Metadata = { title: "Bảng giá", description: "Bảng giá thiệp mời online: miễn phí để bắt đầu, nâng cấp một lần cho cả tài khoản." };

const FAQ: [string, string][] = [
  ["Gói Miễn phí có giới hạn thời gian không?", "Không. Bạn dùng mọi mẫu, gửi link cho khách, nhận xác nhận tham dự và lời chúc mà không mất phí."],
  ["Nâng cấp một lần áp dụng cho bao nhiêu thiệp?", "Cho mọi thiệp trong tài khoản, cả thiệp cũ và thiệp tạo sau này, trong suốt thời hạn của gói."],
  ["Hết hạn gói thì thiệp có bị xoá không?", "Không. Thiệp vẫn mở được bình thường, chỉ quay về quyền lợi của gói Miễn phí (ví dụ hiện lại dòng thương hiệu). Bạn có thể gia hạn bất cứ lúc nào, thời hạn được cộng nối tiếp."],
  ["Thanh toán bằng cách nào?", "Chuyển khoản qua mã VietQR, quét bằng ứng dụng ngân hàng bất kỳ. Số tiền và nội dung đã điền sẵn, tài khoản được nâng cấp ngay khi chúng tôi xác nhận."],
  ["Chuyển khoản rồi mà chưa thấy nâng cấp?", "Thường chỉ mất vài phút. Nếu quá lâu, hãy liên hệ kèm ảnh chụp giao dịch và mã đơn (bắt đầu bằng TO), chúng tôi xử lý ngay."],
  ["Có tự gia hạn hay trừ tiền hằng tháng không?", "Không. Mỗi lần nâng cấp là một lần thanh toán, không tự gia hạn, không lưu thông tin thẻ."],
];

export default function Page() {
  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Bảng giá</p>
        <h1 className="font-display mt-2 text-4xl font-bold sm:text-5xl">Bắt đầu miễn phí, nâng cấp khi cần</h1>
        <p className="muted mt-3">Thanh toán một lần cho cả tài khoản: mọi thiệp bạn tạo đều được nâng cấp. Không thu phí hằng tháng, không tự gia hạn.</p>
      </div>
      <div className="mt-12"><PricingCards /></div>

      <section className="mx-auto mt-20 max-w-4xl" aria-labelledby="cmp">
        <h2 id="cmp" className="font-display text-center text-3xl font-bold">So sánh các gói</h2>
        <div className="mt-8"><PlanCompare /></div>
      </section>

      <section className="mx-auto mt-20 grid max-w-5xl gap-10 md:grid-cols-[1fr_1.6fr]">
        <div>
          <p className="eyebrow">Thanh toán</p>
          <h2 className="font-display mt-2 text-3xl font-bold">Cách nâng cấp</h2>
          <ol className="steps-v mt-6">
            <li><b>Vào Thiệp của tôi</b><span className="muted">Bấm “Nâng cấp” hoặc mở trang <Link href="/nang-cap" className="underline">Nâng cấp tài khoản</Link>.</span></li>
            <li><b>Quét mã VietQR</b><span className="muted">Số tiền và nội dung chuyển khoản đã điền sẵn.</span></li>
            <li><b>Dùng ngay</b><span className="muted">Tài khoản lên gói khi chúng tôi nhận được tiền, thường trong vài phút.</span></li>
          </ol>
        </div>
        <div className="flex flex-col gap-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="faq-item card">
              <summary>{q}</summary>
              <p className="muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
      <p className="muted mt-14 text-center text-sm">Cần xuất hóa đơn hoặc làm thiệp số lượng lớn cho công ty? <Link href="/lien-he" className="underline">Liên hệ chúng tôi</Link>.</p>
    </div>
  );
}
