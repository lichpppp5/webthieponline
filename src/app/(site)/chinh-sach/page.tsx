import type { Metadata } from "next";

export const metadata: Metadata = { title: "Chính sách & điều khoản" };

const SECTIONS: [string, string[]][] = [
  ["Dữ liệu chúng tôi lưu", ["Thông tin bạn nhập vào thiệp (tên, ngày, địa điểm, ảnh, số tài khoản).", "Xác nhận tham dự và lời chúc do khách gửi.", "Email đăng nhập của bạn.", "Lịch sử đơn nâng gói: mã đơn, gói, số tiền, trạng thái thanh toán."]],
  ["Ai xem được thiệp", ["Thiệp ở trạng thái Nháp chỉ bạn xem được.", "Thiệp đã Phát hành: bất kỳ ai có link đều xem được.", "Danh sách khách, xác nhận tham dự và số điện thoại chỉ chủ thiệp xem được."]],
  ["Tiền mừng", ["Mã VietQR chuyển tiền thẳng vào tài khoản bạn khai báo. Chúng tôi không giữ hay xử lý khoản tiền nào."]],
  ["Xóa dữ liệu", ["Xóa thiệp trong trang Thiệp của tôi sẽ xóa luôn khách mời, xác nhận và lời chúc kèm theo.", "Muốn xóa tài khoản, gửi yêu cầu qua trang Liên hệ."]],
  ["Hoàn tiền", ["Gói trả phí được hoàn tiền trong 7 ngày nếu thiệp chưa được phát hành."]],
];

export default function Page() {
  return (
    <div className="container-x max-w-3xl py-12">
      <p className="eyebrow">Pháp lý</p>
      <h1 className="font-display mt-2 text-4xl font-bold">Chính sách & điều khoản</h1>
      <p className="muted mt-3">Bản tóm tắt dễ đọc. Hãy nhờ người có chuyên môn rà soát trước khi kinh doanh chính thức.</p>
      <div className="mt-10 flex flex-col gap-8">
        {SECTIONS.map(([h, items]) => (
          <section key={h}>
            <h2 className="text-xl font-semibold">{h}</h2>
            <ul className="muted mt-3 list-disc space-y-1.5 pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul>
          </section>
        ))}
      </div>
    </div>
  );
}
