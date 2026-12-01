# ThiepOnline (thieponline.net) · Website thiệp mời online

Website tạo thiệp mời online cho **đám cưới, sinh nhật, thôi nôi, khai trương, tân gia và sự kiện**.
Xây bằng **Next.js 15 + React 19 + TypeScript + Tailwind CSS**, dữ liệu và đăng nhập bằng **Supabase**.

## Tính năng

| Phần | Tính năng |
|---|---|
| Trang công khai | Trang chủ, thư viện mẫu (lọc theo loại, phong cách, tìm kiếm), xem mẫu, tính năng, bảng giá, liên hệ, chính sách |
| Tài khoản | Đăng ký, đăng nhập, quên mật khẩu |
| Trình soạn thiệp | Xem trước trực tiếp trên khung điện thoại, đổi mẫu, nhiều buổi (lễ/tiệc), gia đình hai bên, chuyện tình yêu, tải ảnh (tự thu nhỏ), nhạc có sẵn hoặc tải MP3, tài khoản mừng VietQR, bật/tắt từng phần, tự đặt đường link, lưu nháp / phát hành |
| Trang thiệp cho khách | Phong bì mở thiệp, ảnh bìa, lịch âm tự động, lịch tháng, đếm ngược, chỉ đường Google Maps, thêm vào Google Calendar, album + phóng to ảnh, xác nhận tham dự, sổ lưu bút, mã VietQR, nhạc nền, link riêng ghi tên khách |
| Quản lý thiệp | Thống kê người đến, lượt xem, mã QR của thiệp để in, tạo link riêng hàng loạt, xuất CSV (Excel), ẩn/xóa lời chúc, xóa xác nhận |

## Chạy thử trên máy (5 phút)

Cần cài [Node.js 20+](https://nodejs.org).

```bash
cd webthiepcuoionline
npm install
npm run dev
```

Mở http://localhost:3000. Khi chưa cấu hình Supabase, web chạy ở **chế độ demo**:
đăng nhập bằng email/mật khẩu bất kỳ, dữ liệu lưu trong trình duyệt.

## Chạy thật với Supabase (miễn phí)

1. Tạo project tại https://supabase.com.
2. Vào **SQL Editor**, dán toàn bộ file `supabase/schema.sql` và bấm Run. File này tạo bảng, quyền truy cập (RLS) và kho lưu ảnh/nhạc `media`.
3. Vào **Project Settings → API**, chép `Project URL` và `anon public key`.
4. Tạo file `.env.local` (chép từ `.env.example`) và điền:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   NEXT_PUBLIC_SITE_URL=https://thieponline.net
   ```
5. Trong **Authentication → URL Configuration**, đặt Site URL là tên miền của bạn.
6. Chạy lại `npm run dev`.

## Quản trị & thanh toán chuyển khoản VietQR

Trang quản trị: **/quan-tri** (Tổng quan, Người dùng, Đổi gói thủ công, Thanh toán, Tính năng & gói, Mã khuyến mãi, Mẫu thiệp, Tài khoản nhận tiền).

**Cấp quyền quản trị**
- Chế độ demo: đăng nhập bằng `admin@thieponline.local` (hoặc email trong biến `NEXT_PUBLIC_ADMIN_EMAILS`).
- Supabase: chạy lại `supabase/schema.sql`, rồi trong SQL Editor:
  ```sql
  insert into public.admins(user_id) select id from auth.users where email = 'email-cua-ban@gmail.com';
  ```

**Luồng nâng gói**
1. Vào /quan-tri/cai-dat nhập tài khoản ngân hàng nhận tiền.
2. Khách bấm “Nâng cấp” ở thiệp → chọn gói, nhập mã khuyến mãi (nếu có) → nhận mã VietQR có sẵn số tiền và nội dung `TOxxxxxx`.
3. Khi thấy tiền về, vào /quan-tri/thanh-toan bấm “Đã nhận tiền” (có thể dán dòng sao kê vào ô tìm để tìm đơn). Thiệp của khách tự lên gói, trang của khách tự cập nhật.
4. Mã giảm 100% nâng gói ngay, ghi là “Nhận gói bằng mã”, không tính doanh thu.

Giá, quyền lợi (số ảnh, tải nhạc, ẩn thương hiệu, xuất Excel) sửa trong /quan-tri/goi. Trên Supabase, giá và việc nâng gói được kiểm tra ở máy chủ (hàm `create_order`), chủ thiệp không tự đổi gói được.

Có thể tự xác nhận khi tiền về qua webhook SePay / Casso (xem mục bên dưới).

## Trình chiếu ảnh (/trinh-chieu)

Chọn mẫu (9 mẫu), thêm ảnh, sửa chữ, chọn nhạc, chỉnh từng cảnh (kiểu cảnh, thời lượng, chuyển cảnh, chuyển động), kéo thả đổi thứ tự, xem toàn màn hình và **tải video MP4/WebM** (720p hoặc 1080p). Ảnh và nhạc chỉ xử lý trong trình duyệt, không tải lên máy chủ. Khi xuất video, máy chiếu lại toàn bộ theo thời gian thật nên cần giữ tab mở.

## Google Analytics

Điền `NEXT_PUBLIC_GA_ID=G-xxxxxxx` (GA4 → Admin → Data streams) vào `.env.local` hoặc biến môi trường trên Vercel. Trang quản trị và trình soạn thiệp không được đếm.

## Tự xác nhận chuyển khoản (SePay / Casso)

1. Chạy lại `supabase/schema.sql` (thêm bảng `payment_events` và hàm `auto_confirm_payment`).
2. Thêm biến môi trường máy chủ: `SUPABASE_SERVICE_ROLE_KEY` và `PAYMENT_WEBHOOK_KEY` (chuỗi bí mật tự đặt).
3. Trong SePay/Casso tạo webhook tới `https://<tên-miền>/api/thanh-toan/webhook`, xác thực bằng `PAYMENT_WEBHOOK_KEY` (SePay: “API Key”; Casso: “Secure token”).
4. Khi có tiền vào kèm nội dung `TOxxxxxx` đủ số tiền, đơn tự chuyển “Đã thanh toán” và thiệp lên gói. Lịch sử xem ở /quan-tri/thanh-toan.

## Website, Poster, Email (trong /quan-tri)

- **Website:** email, điện thoại, giờ làm việc, địa chỉ, link Facebook/Zalo/TikTok (hiện ở chân trang và trang Liên hệ) và thanh thông báo trên đầu website.
- **Poster:** tạo ảnh quảng cáo PNG (vuông 1080, story 1080×1920, ảnh bìa 1200×630) từ các mẫu thiệp, sửa nhãn, tiêu đề, mô tả.
- **Email:** sửa 3 mẫu email gửi khách (hướng dẫn thanh toán, đã nâng cấp, chưa nhận được tiền), xem trước, gửi thử. Gửi qua [Resend](https://resend.com): thêm biến máy chủ `RESEND_API_KEY`, `EMAIL_FROM` (tên miền đã xác minh) và `SUPABASE_SERVICE_ROLE_KEY`.

## Đưa lên mạng (Vercel)

1. Đẩy thư mục này lên GitHub.
2. Vào https://vercel.com → **Add New Project** → chọn repo.
3. Thêm 3 biến môi trường ở bước 4 phía trên → **Deploy**.
4. Gắn tên miền riêng trong **Settings → Domains**.

## Cấu trúc thư mục

```
src/
  app/
    (site)/                 Các trang có header/footer
      page.tsx              Trang chủ
      mau-thiep/            Thư viện mẫu
      tinh-nang/  bang-gia/  lien-he/  chinh-sach/
      dang-nhap/            Đăng nhập / đăng ký
      bang-dieu-khien/      Thiệp của tôi
      thiep/[id]/           Quản lý một thiệp (khách, xác nhận, lời chúc)
    nang-cap/[id]/          Nâng gói thiệp (chuyển khoản VietQR)
    quan-tri/               Trang quản trị
    tao-thiep/              Trình soạn thiệp mới  (?mau=<mã mẫu>)
    soan-thiep/[id]/        Sửa thiệp
    xem-mau/[id]/           Xem thiệp mẫu
    t/[slug]/               Trang thiệp gửi khách (?k=<mã khách>)
  components/
    invitation/             Giao diện thiệp (dùng chung cho xem trước, mẫu, khách)
    editor/                 Trình soạn thiệp
    dashboard/              Thiệp của tôi, trang quản lý
    home/  site/            Trang chủ, header, footer, đăng nhập, liên hệ
  lib/
    catalog.ts              Loại thiệp, MẪU THIỆP, ngân hàng, nội dung mẫu
    site.ts                 Tên web, thông tin liên hệ
    plans.ts                GÓI & GIÁ mặc định, mã khuyến mãi, tính tiền
    lunar.ts                Đổi ngày dương sang âm lịch Việt Nam
    vietqr.ts               Tạo mã VietQR chuẩn NAPAS
    music.ts                Nhạc nền hộp nhạc (Web Audio)
    data/                   Lớp dữ liệu: supabase.ts (thật) và demo.ts (trình duyệt)
supabase/schema.sql         Cơ sở dữ liệu + bảo mật
```

## Tùy chỉnh nhanh

- **Tên web, email, số điện thoại, bảng giá**: `src/lib/site.ts`
- **Thêm mẫu thiệp mới**: thêm một dòng vào `TEMPLATES` trong `src/lib/catalog.ts` (màu, font, họa tiết)
- **Màu chủ đạo của web**: biến `--accent` trong `src/app/globals.css`

## Việc còn lại trước khi kinh doanh

Trang /quan-tri hiện mục **“Chuẩn bị chạy thật”** liệt kê những gì còn thiếu. Tóm tắt:

- Nối Supabase và đặt `NEXT_PUBLIC_SITE_URL` đúng tên miền (dùng cho link gửi khách, email, `sitemap.xml`, `robots.txt`).
- Nhập tài khoản ngân hàng nhận tiền trong /quan-tri/cai-dat.
- Nhập email, số điện thoại thật trong /quan-tri/website và rà soát trang Chính sách.
- Không bắt buộc: webhook SePay/Casso, Resend, Google Analytics.
- Cổng thanh toán thẻ/ví (VNPay / MoMo / PayOS) chưa có, cần tài khoản merchant. Hiện thanh toán bằng chuyển khoản VietQR.

## SEO

`/sitemap.xml` (trang công khai + mọi mẫu thiệp) và `/robots.txt` được tạo tự động từ `NEXT_PUBLIC_SITE_URL`. Sau khi đưa lên mạng, khai báo sitemap trong Google Search Console. Trang thiệp gửi khách (`/t/...`) và trang quản trị có thẻ `noindex`.
