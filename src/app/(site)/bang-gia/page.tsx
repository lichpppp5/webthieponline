import Link from "next/link";
import type { Metadata } from "next";
import { PricingCards } from "@/components/site/PricingCards";

export const metadata: Metadata = { title: "Bảng giá" };

export default function Page() {
  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">Bảng giá</p>
        <h1 className="font-display mt-2 text-4xl font-bold">Bắt đầu miễn phí, nâng cấp khi cần</h1>
        <p className="muted mt-3">Thanh toán một lần cho cả tài khoản: mọi thiệp bạn tạo đều được nâng cấp. Không thu phí hằng tháng, không tự gia hạn.</p>
      </div>
      <div className="mt-12"><PricingCards /></div>
      <div className="card mx-auto mt-10 max-w-2xl p-6 text-sm">
        <h2 className="font-semibold">Cách nâng cấp</h2>
        <ol className="muted mt-2 list-decimal space-y-1 pl-5">
          <li>Vào <Link href="/bang-dieu-khien" className="underline">Thiệp của tôi</Link>, bấm “Nâng cấp” (hoặc mở trang <Link href="/nang-cap" className="underline">Nâng cấp tài khoản</Link>).</li>
          <li>Quét mã VietQR bằng ứng dụng ngân hàng. Số tiền và nội dung chuyển khoản đã điền sẵn.</li>
          <li>Tài khoản được nâng gói ngay khi chúng tôi xác nhận đã nhận tiền (thường trong vài phút). Mọi thiệp cũ và mới đều được mở tính năng.</li>
        </ol>
      </div>
      <p className="muted mt-10 text-center text-sm">Cần xuất hóa đơn hoặc làm thiệp số lượng lớn cho công ty? <Link href="/lien-he" className="underline">Liên hệ chúng tôi</Link>.</p>
    </div>
  );
}
