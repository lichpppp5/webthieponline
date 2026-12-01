import { Reveal } from "@/components/site/Reveal";

const QA: [string, string][] = [
  ["Khách có cần cài ứng dụng không?", "Không. Khách chỉ cần bấm vào link bạn gửi, thiệp mở ngay trên trình duyệt điện thoại."],
  ["Tôi có sửa thiệp sau khi đã gửi được không?", "Được. Mọi thay đổi cập nhật ngay trên cùng đường link, khách không cần nhận link mới."],
  ["Mã QR mừng cưới có an toàn không?", "Mã QR chỉ chứa số tài khoản và ngân hàng của bạn theo chuẩn VietQR. Tiền chuyển thẳng vào tài khoản của bạn, ThiepMungOnline không giữ tiền."],
  ["Làm sao để thiệp ghi tên từng khách?", "Trong trang quản lý thiệp, nhập tên khách để tạo link riêng. Thiệp sẽ hiện “Trân trọng kính mời” kèm tên người đó."],
  ["Ngày âm lịch có chính xác không?", "Ngày âm được tính theo múi giờ Việt Nam (UTC+7), có xử lý tháng nhuận, giống lịch treo tường."],
  ["Tôi có tự đặt đường link được không?", "Được, với mọi gói: bạn đặt đường link theo tên, ví dụ /t/khoi-an. Tên miền riêng (ví dụ khoi-an.vn) hiện chưa hỗ trợ."],
];

export function Faq() {
  return (
    <div className="flex flex-col gap-3">
      {QA.map(([q, a], i) => (
        <Reveal key={q} delay={i * 60}>
        <details className="faq card group p-5 open:shadow-soft">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
            {q}
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xl transition duration-300 group-open:rotate-45"  style={{ color: "var(--accent)", background: "var(--soft)" }} aria-hidden="true">+</span>
          </summary>
          <p className="muted mt-3 text-sm leading-relaxed">{a}</p>
        </details>
        </Reveal>
      ))}
    </div>
  );
}
