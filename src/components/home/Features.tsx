import { Reveal } from "@/components/site/Reveal";
import { CalendarHeart, MapPin, Music, QrCode, Send, BookHeart, Users, Images, Moon, Smartphone, BarChart3, Timer } from "lucide-react";

export const FEATURES = [
  { icon: Send, title: "Link riêng cho từng khách", text: "Thiệp ghi “Trân trọng kính mời” kèm tên từng người. Gửi qua Zalo, Messenger hay tin nhắn." },
  { icon: Users, title: "Xác nhận tham dự", text: "Khách báo có đến hay không, đi mấy người, khách nhà trai hay nhà gái. Bạn xem thống kê ngay." },
  { icon: BookHeart, title: "Sổ lưu bút", text: "Khách để lại lời chúc ngay trên thiệp. Bạn có thể ẩn lời chúc không phù hợp." },
  { icon: QrCode, title: "Mã VietQR mừng cưới", text: "Tự tạo mã QR chuẩn NAPAS cho 20 ngân hàng. Khách quét bằng app ngân hàng nào cũng được." },
  { icon: Moon, title: "Lịch âm tự động", text: "Chọn ngày dương, thiệp tự ghi “Tức ngày… tháng… năm Bính Ngọ”, có cả tháng nhuận." },
  { icon: MapPin, title: "Chỉ đường Google Maps", text: "Nút chỉ đường tới nhà hàng, và nút thêm sự kiện vào lịch điện thoại của khách." },
  { icon: Music, title: "Nhạc nền", text: "Chọn giai điệu có sẵn, hoặc tải bài hát của bạn với gói Cao cấp. Nhạc bật khi khách mở phong bì." },
  { icon: Images, title: "Album & chuyện tình", text: "Ảnh bìa, album ảnh cưới và dòng thời gian chuyện tình yêu của hai bạn." },
  { icon: Timer, title: "Đếm ngược & lịch tháng", text: "Đồng hồ đếm ngược đến giờ cử hành và tờ lịch đánh dấu ngày vui." },
  { icon: CalendarHeart, title: "Nhiều buổi trong một thiệp", text: "Lễ vu quy, lễ thành hôn, tiệc cưới: mỗi buổi có giờ và địa điểm riêng." },
  { icon: BarChart3, title: "Quản lý khách & xuất Excel", text: "Bảng tổng hợp người đến, số khách, số điện thoại. Gói Cao cấp tải về file CSV mở bằng Excel." },
  { icon: Smartphone, title: "Đẹp trên điện thoại", text: "Thiết kế cho màn hình điện thoại trước tiên, mở nhanh cả khi mạng yếu." },
];

export function FeatureGrid({ limit }: { limit?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURES.slice(0, limit).map((f, i) => (
        <Reveal key={f.title} delay={(i % 3) * 90} className="card card-hover flex gap-4 p-5">
          <span className="icon-pop grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: "var(--soft)", color: "var(--accent)" }}>
            <f.icon size={20} />
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold">{f.title}</h3>
            <p className="muted mt-1 text-sm leading-relaxed">{f.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
