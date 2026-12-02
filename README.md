# ThiepMungOnline (thiepmungonline.net) · Website thiệp mời online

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
   NEXT_PUBLIC_SITE_URL=https://thiepmungonline.net
   ```
5. Trong **Authentication → URL Configuration**, đặt Site URL là tên miền của bạn.
6. Chạy lại `npm run dev`.

## Đăng nhập / đăng ký bằng Google (cho khách)

Trang /dang-nhap có nút **Tiếp tục với Google** (tab Đăng ký: **Đăng ký bằng Google**). Lần đầu bấm là tự tạo tài khoản, không cần mật khẩu; quản trị vẫn nhận tin Telegram “tài khoản mới” như đăng ký bằng email. Ở chế độ demo, nút này giả lập bằng ô nhập Gmail.

Bật khi chạy thật (khoảng 10 phút):
1. **Google Cloud Console** (console.cloud.google.com) > APIs & Services:
   - *OAuth consent screen*: chọn External, tên ứng dụng ThiepMungOnline, email hỗ trợ, tên miền `thiepmungonline.net`, phạm vi `email`, `profile`, `openid`; bấm Publish.
   - *Credentials* > Create credentials > OAuth client ID > Web application:
     - Authorized JavaScript origins: `https://thiepmungonline.net` (thêm `http://localhost:3000` để thử trên máy).
     - Authorized redirect URIs: `https://<mã-dự-án>.supabase.co/auth/v1/callback` (copy đúng địa chỉ hiện trong Supabase ở bước 2).
2. **Supabase** > Authentication > Providers > **Google**: bật, dán Client ID và Client Secret.
3. **Supabase** > Authentication > URL Configuration: Site URL `https://thiepmungonline.net`; Redirect URLs thêm `https://thiepmungonline.net/**` và `http://localhost:3000/**`.
4. Thêm biến môi trường `NEXT_PUBLIC_GOOGLE_AUTH=1` (Vercel > Settings > Environment Variables) rồi deploy lại. Chưa đặt biến này thì nút Google không hiện.

Ghi chú: khách đã đăng ký bằng email trước đó mà dùng Google cùng địa chỉ thì Supabase tự gộp vào cùng tài khoản (email Google đã xác minh). Tài khoản tạo bằng Google không có mật khẩu; muốn đăng nhập bằng email thì dùng “Quên mật khẩu” để đặt. Trang quản trị /admin-ad chỉ đăng nhập bằng mật khẩu + mã 2 lớp, không dùng Google.

## Quản trị & thanh toán chuyển khoản VietQR

Trang quản trị: **/admin-ad** (Tổng quan, Người dùng, Đổi gói thủ công, Thanh toán, Tính năng & gói, Mã khuyến mãi, Mẫu thiệp & ảnh mẫu, Website, Poster, Telegram, Email, Tài khoản nhận tiền).

**Cấp quyền quản trị**
- Chế độ demo: vào /admin-ad, đăng nhập `admin@thiepmungonline.local` (hoặc email trong `NEXT_PUBLIC_ADMIN_EMAILS`) với mật khẩu `NEXT_PUBLIC_DEMO_ADMIN_PASSWORD` (mặc định `Admin@2026`). Chế độ demo chỉ để thử trên máy, dữ liệu nằm trong trình duyệt nên không coi là bảo mật.
- Supabase: tạo tài khoản bằng trang /dang-nhap (mật khẩu mạnh), chạy lại `supabase/schema.sql`, rồi trong SQL Editor:
  ```sql
  insert into public.admins(user_id) select id from auth.users where email = 'email-cua-ban@gmail.com';
  ```

**Bảo mật trang quản trị (/admin-ad)**
- Đăng nhập riêng ở /admin-ad: không có nút đăng ký, báo lỗi chung chung (không lộ email nào là quản trị), sai 5 lần thì khoá 15 phút trên trình duyệt đó (Supabase còn giới hạn số lần đăng nhập ở máy chủ). Đường cũ /quan-tri trả 404; /admin-ad không có trong robots.txt hay sitemap.
- **Bắt buộc xác thực 2 lớp** (Google Authenticator / Microsoft Authenticator / Authy): lần đầu đăng nhập quét mã QR để bật, các lần sau nhập mã 6 số. Bật “TOTP” trong Supabase: Authentication > Multi-Factor (mặc định đã bật).
- Kiểm tra ở máy chủ, không chỉ ở giao diện: hàm `is_admin()` chỉ đúng khi tài khoản có trong bảng `admins` **và** phiên đã qua bước 2 lớp (`aal2`). Mọi quyền quản trị (RLS, các hàm RPC, API /api/telegram/admin, /api/email/*) đều đi qua hàm này, nên lộ mật khẩu cũng không vào được nếu không có điện thoại.
- Tự đăng xuất sau 30 phút không thao tác; nút Đăng xuất ở cuối thanh bên.
- Header: `X-Frame-Options: DENY` + `frame-ancestors 'none'` (chống nhúng trang), `Cache-Control: no-store`, `X-Robots-Tag: noindex`; toàn site có `nosniff`, `Referrer-Policy`, `Permissions-Policy`, ẩn `X-Powered-By`.
- **Mất điện thoại** (khôi phục khẩn cấp): trong Supabase > Authentication > Users, xoá yếu tố MFA của tài khoản rồi đăng nhập lại để bật với điện thoại mới. Hoặc tạm tắt yêu cầu 2 lớp bằng SQL rồi bật lại ngay sau khi xong:
  ```sql
  update public.private_settings set data = data || '{"admin_mfa_required": false}' where id = 1;  -- tắt tạm
  update public.private_settings set data = data || '{"admin_mfa_required": true}'  where id = 1;  -- bật lại
  ```

**Gói theo tài khoản**
Gói mua cho **tài khoản**, không phải từng thiệp: tài khoản lên Cao cấp thì mọi thiệp (cũ và mới) đều được mở tính năng. Mỗi gói có thời hạn (mặc định 24 tháng, 0 = vĩnh viễn, sửa trong /admin-ad/goi). Mua lại đúng gói đang dùng thì được cộng nối tiếp. Hết hạn thì tài khoản về Miễn phí (chạy tự động mỗi ngày, xem mục Vercel Cron). Tài khoản đã mua theo từng thiệp trước đây được giữ gói vĩnh viễn khi chạy lại `schema.sql`.

**Luồng nâng gói**
1. Vào /admin-ad/cai-dat nhập tài khoản ngân hàng nhận tiền.
2. Khách vào /nang-cap (hoặc bấm “Nâng cấp” ở Thiệp của tôi) → chọn gói, nhập mã khuyến mãi (nếu có) → nhận mã VietQR có sẵn số tiền và nội dung `TOxxxxxx`.
3. Bot Telegram báo đơn mới kèm nút **Duyệt / Từ chối** (xem mục Telegram). Hoặc vào /admin-ad/thanh-toan bấm “Đã nhận tiền”. Tài khoản của khách tự lên gói, trang của khách tự cập nhật.
4. Mã giảm 100% nâng gói ngay, ghi là “Nhận gói bằng mã”, không tính doanh thu.

Giá, thời hạn, quyền lợi (số ảnh, tải nhạc, ẩn thương hiệu, xuất Excel) sửa trong /admin-ad/goi. Trên Supabase, giá và việc nâng gói được kiểm tra ở máy chủ (hàm `create_account_order`), chủ thiệp không tự đổi gói được. Quản trị viên đổi gói / gia hạn tay ở /admin-ad/doi-goi và khoá tài khoản rác ở /admin-ad/nguoi-dung (thiệp của tài khoản bị khoá không hiện với khách).

## Telegram: duyệt đơn & báo tài khoản mới

1. Cần `SUPABASE_SERVICE_ROLE_KEY` trên máy chủ và website chạy trên tên miền https (Vercel).
2. Nhắn **@BotFather** lệnh `/newbot`, lấy bot token, dán vào **/admin-ad/telegram**.
3. Mở bot, bấm **Start** (hoặc thêm bot vào nhóm và nhắn `/start`). Bot trả lời chat ID; chọn chat đó trong trang Telegram, bấm **Lưu**.
4. Bấm **Kết nối** (đăng ký webhook `/api/telegram/webhook` có chuỗi bí mật), rồi **Gửi tin thử**.

Mỗi đơn mới: bot nhắn mã đơn, email, gói, số tiền, kèm nút **✅ Duyệt & nâng gói** / **❌ Từ chối**; bấm xong phải xác nhận thêm một lần. Duyệt là tài khoản khách lên gói ngay (không dùng key), khách nhận email (nếu có Resend), tin nhắn tự cập nhật kết quả. Mỗi tài khoản mới: bot báo email và giờ đăng ký, kèm nút **🔒 Khoá**. Chỉ các chat đã cấu hình mới bấm được nút. Khi SePay/Casso tự xác nhận tiền về, bot báo kết quả (và cảnh báo khi chuyển thiếu tiền).

## Vercel Cron (hết hạn gói)

`vercel.json` đã có lịch chạy `/api/cron/het-han` mỗi ngày lúc 08:00 giờ Việt Nam. Thêm biến môi trường `CRON_SECRET` (chuỗi bí mật tự đặt) trên Vercel để bật. Tài khoản hết hạn về gói Miễn phí và bot Telegram báo số tài khoản vừa hết hạn.

## Ảnh mẫu

Vào **/admin-ad/mau-thiep**, mục “Ảnh mẫu theo loại thiệp”: tải tối đa 12 ảnh cho mỗi loại (cưới, sinh nhật, thôi nôi, khai trương, tân gia, sự kiện). Ảnh hiện ở trang xem mẫu (ảnh bìa + album) và làm ảnh đại diện cho các mẫu trong thư viện; mỗi mẫu tự lấy một ảnh bìa khác nhau, hoặc chọn tay cho từng mẫu. Dùng ảnh tự chụp hoặc ảnh có giấy phép thương mại (Unsplash, Pexels).

Khi chưa tải ảnh riêng, web dùng **bộ 205 ảnh có sẵn** trong `public/mau/` (giấy phép [Pexels](https://www.pexels.com/license/): dùng thương mại miễn phí, không bắt buộc ghi nguồn). Bộ ảnh đã được soát tay từng tấm: **chỉ người châu Á** (phần lớn là người Việt: áo dài, lễ gia tiên, Tết) hoặc ảnh không có người (bàn tiệc, nội thất, bánh); bỏ ảnh có tên người thật hay thương hiệu trên phông. `src/lib/samplePhotos.json` ghi tác giả, link gốc và **điểm tâm** (`x`, `y`) của từng ảnh để ảnh bìa căn đúng khuôn mặt. Ảnh dùng cho từng mẫu khai báo ở trường `photos` của mẫu trong `src/lib/catalog.ts`.

Tải thêm ảnh bằng khoá Pexels miễn phí (giữ nguyên bộ đã soát, đánh số tiếp):

```bash
PEXELS_API_KEY=xxxx node scripts/tai-anh-pexels.mjs --them tangia 8 "asian family home" "vietnamese family meal"
```

Không chạy chế độ tải lại cả bộ (`node scripts/tai-anh-pexels.mjs`) trừ khi muốn làm lại từ đầu: lệnh đó xoá bộ ảnh đã soát và các mẫu sẽ trỏ sai ảnh. Không ghi khoá vào code.

## Kiểu trang (phần thân thiệp)

Bìa có nhiều bố cục; phần thân thiệp (từ lời mời trở xuống) có 8 **kiểu trang** khác nhau về tiêu đề, khung giờ tiệc, lịch, đếm ngược, album, nút và đường phân cách: Kính trong suốt (`glass`), Giấy cổ điển (`classic`), Tối giản Hàn Quốc (`minimal`), Tạp chí (`editorial`), Truyền thống đỏ vàng (`lacquer`, chữ 囍 cho thiệp cưới, 福 cho dịp khác), Sang trọng đen vàng (`luxe`), Scrapbook vintage (`vintage`), Vui nhộn trẻ em (`playful`). Mỗi mẫu chọn kiểu ở trường `skin` trong `src/lib/catalog.ts` (CSS trong `globals.css`, mục "KIỂU TRANG"). Thư viện có bộ lọc "Kiểu trang". Nền ảnh mờ mặc định bật cho kiểu Kính; khách tự bật/tắt trong trình soạn.

## Căn chỉnh ảnh trong trình soạn thiệp

Ở mục **Ảnh** của trình soạn, bấm vào một ảnh để mở hộp căn chỉnh: kéo để dời ảnh, cuộn chuột / chụm hai ngón / thanh trượt để phóng to thu nhỏ (100–300%), xem trước theo khung bìa dọc, 3:4 hoặc vuông, có lưới chia ba. Vị trí lưu ngay trong đường dẫn ảnh (`anh.jpg#x=50&y=30&z=1.2`, xem `src/lib/photo.ts`) nên áp dụng cho mọi khung ảnh trong thiệp (bìa, album); ảnh cũ không có thông tin này vẫn hiển thị như trước.

Icon minh hoạ trong thiệp (nhẫn cưới, bánh kem, lục lạc, ruy băng, ngôi nhà, ly rượu, lịch, bản đồ, máy ảnh, phong thư, lì xì...) được vẽ riêng trong `src/components/invitation/SecIcon.tsx` và tự đổi theo màu của từng mẫu.

Có thể tự xác nhận khi tiền về qua webhook SePay / Casso (xem mục bên dưới).

## Trình chiếu ảnh (/trinh-chieu)

Chọn mẫu (9 mẫu), thêm ảnh, sửa chữ, chọn nhạc, chỉnh từng cảnh (kiểu cảnh, thời lượng, chuyển cảnh, chuyển động), kéo thả đổi thứ tự, xem toàn màn hình và **tải video MP4/WebM** (720p hoặc 1080p). Ảnh và nhạc chỉ xử lý trong trình duyệt, không tải lên máy chủ. Xuất video có hai cách:

- **Xuất nhanh** (Chrome, Edge, Safari 16.4+ có WebCodecs): từng khung hình được vẽ rồi mã hoá H.264 ngay bằng `VideoEncoder`, nhạc được dựng sẵn bằng `OfflineAudioContext` rồi mã hoá AAC (hoặc Opus), sau đó ghép thành MP4 bằng `mp4-muxer` (`src/lib/slideshow/encode.ts`). Không phải chờ phát theo thời gian thật; video 55 giây 1080p xuất trong khoảng 16 giây trên máy thường, không cần giữ tab đang xem.
- **Ghi thường** (dự phòng khi trình duyệt chưa có WebCodecs hoặc xuất nhanh bị lỗi): dùng `MediaRecorder`, máy chiếu lại toàn bộ theo thời gian thật nên cần giữ tab mở.

## Google Analytics

Điền `NEXT_PUBLIC_GA_ID=G-xxxxxxx` (GA4 → Admin → Data streams) vào `.env.local` hoặc biến môi trường trên Vercel. Trang quản trị và trình soạn thiệp không được đếm.

## Tự xác nhận chuyển khoản (SePay / Casso)

1. Chạy lại `supabase/schema.sql` (thêm bảng `payment_events` và hàm `auto_confirm_payment`).
2. Thêm biến môi trường máy chủ: `SUPABASE_SERVICE_ROLE_KEY` và `PAYMENT_WEBHOOK_KEY` (chuỗi bí mật tự đặt).
3. Trong SePay/Casso tạo webhook tới `https://<tên-miền>/api/thanh-toan/webhook`, xác thực bằng `PAYMENT_WEBHOOK_KEY` (SePay: “API Key”; Casso: “Secure token”).
4. Khi có tiền vào kèm nội dung `TOxxxxxx` đủ số tiền, đơn tự chuyển “Đã thanh toán” và thiệp lên gói. Lịch sử xem ở /admin-ad/thanh-toan.

## Website, Poster, Email (trong /admin-ad)

- **Website:** email, điện thoại, giờ làm việc, địa chỉ, link Facebook/Zalo/TikTok (hiện ở chân trang và trang Liên hệ) và thanh thông báo trên đầu website.
- **Poster:** tạo ảnh quảng cáo PNG (vuông 1080, story 1080×1920, ảnh bìa 1200×630) từ các mẫu thiệp, sửa nhãn, tiêu đề, mô tả.
- **Email:** sửa 3 mẫu email gửi khách (hướng dẫn thanh toán, đã nâng cấp, chưa nhận được tiền), xem trước, gửi thử. Gửi qua [Resend](https://resend.com): thêm biến máy chủ `RESEND_API_KEY`, `EMAIL_FROM` (tên miền đã xác minh) và `SUPABASE_SERVICE_ROLE_KEY`.

## Đưa lên VPS riêng (Ubuntu + Nginx + PM2)

Web chạy song song với web khác trên cùng VPS: dùng cổng riêng **3020** và một khối Nginx riêng cho `thiepmungonline.net`, không sửa cấu hình cũ.

1. Trỏ tên miền: bản ghi **A** `thiepmungonline.net` (và `www`) → IP của VPS.
2. Trên VPS (root):
   ```bash
   git clone https://github.com/lichpppp5/webthieponline.git /var/www/thiepmungonline
   bash /var/www/thiepmungonline/deploy/setup-vps.sh
   ```
   Lần đầu script tạo `/var/www/thiepmungonline/.env.production` rồi dừng. Điền khoá (Supabase, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`…; các biến `NEXT_PUBLIC_` phải điền **trước khi build**) bằng `nano`, rồi chạy lại script (có thể thêm `CERT_EMAIL=ban@gmail.com` phía trước để nhận cảnh báo SSL).
3. Script tự: thêm swap 2 GB (VPS 1 GB RAM mới build được), cài PM2, build, chạy ở cổng 3020, thêm Nginx, xin HTTPS Let's Encrypt (khi tên miền đã trỏ đúng), đặt lịch chạy `/api/cron/het-han` mỗi ngày lúc 08:00 (thay cho Vercel Cron).
4. Cập nhật bản mới từ GitHub: `bash /var/www/thiepmungonline/deploy/update.sh`.
5. Supabase → Authentication → URL Configuration: Site URL `https://thiepmungonline.net`. Webhook SePay/Casso: `https://thiepmungonline.net/api/thanh-toan/webhook`.

## Đưa lên mạng (Vercel)

1. Đẩy thư mục này lên GitHub.
2. Vào https://vercel.com → **Add New Project** → chọn repo.
3. Thêm 3 biến môi trường ở bước 4 phía trên, cùng `SUPABASE_SERVICE_ROLE_KEY` và `CRON_SECRET` → **Deploy**.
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
    admin-ad/               Trang quản trị (đăng nhập riêng, xác thực 2 lớp)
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

Trang /admin-ad hiện mục **“Chuẩn bị chạy thật”** liệt kê những gì còn thiếu. Tóm tắt:

- Nối Supabase và đặt `NEXT_PUBLIC_SITE_URL` đúng tên miền (dùng cho link gửi khách, email, `sitemap.xml`, `robots.txt`).
- Nhập tài khoản ngân hàng nhận tiền trong /admin-ad/cai-dat.
- Nhập email, số điện thoại thật trong /admin-ad/website và rà soát trang Chính sách.
- Thêm `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, rồi nối bot Telegram ở /admin-ad/telegram.
- Tải ảnh mẫu cho từng loại thiệp ở /admin-ad/mau-thiep.
- Không bắt buộc: webhook SePay/Casso, Resend, Google Analytics.
- Cổng thanh toán thẻ/ví (VNPay / MoMo / PayOS) chưa có, cần tài khoản merchant. Hiện thanh toán bằng chuyển khoản VietQR.

Phân tích đối thủ, giá và nhu cầu thị trường: [docs/phan-tich-thi-truong.md](docs/phan-tich-thi-truong.md).

## SEO

`/sitemap.xml` (trang công khai + mọi mẫu thiệp) và `/robots.txt` được tạo tự động từ `NEXT_PUBLIC_SITE_URL`. Sau khi đưa lên mạng, khai báo sitemap trong Google Search Console. Trang thiệp gửi khách (`/t/...`) và trang quản trị có thẻ `noindex`.
