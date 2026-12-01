import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, Minus } from "lucide-react";
import { FeatureGrid } from "@/components/home/Features";
import { Reveal } from "@/components/site/Reveal";
import { PhoneDemo } from "@/components/site/PhoneDemo";
import { ScreenChrome } from "@/components/site/Device";
import { TemplateThumb } from "@/components/invitation/TemplateThumb";
import { TplCount } from "@/components/site/TplCount";
import { CATEGORIES, SKINS, TPLMAP } from "@/lib/catalog";

export const metadata: Metadata = { title: "Tính năng", description: "Link riêng cho từng khách, xác nhận tham dự, sổ lưu bút, mã VietQR mừng cưới, lịch âm, chỉ đường, 8 kiểu trang và nhiều mẫu thiệp." };

type Group = { id: string; eyebrow: string; title: string; text: string; items: [string, string][]; demo: React.ReactNode };
const GROUPS: Group[] = [
  {
    id: "gui-thiep", eyebrow: "Gửi cho khách", title: "Lời mời đích danh, mở là thấy ngay",
    text: "Mỗi khách nhận một đường link có tên mình. Thiệp mở trên điện thoại, không cần cài ứng dụng, có cả phong bì, nhạc nền và hiệu ứng.",
    items: [["Link riêng cho từng khách", "“Trân trọng kính mời anh Nam”, tạo hàng loạt từ danh sách tên."], ["Phong bì, rèm mở thiệp & nhạc nền", "Khách chạm để mở, nhạc bật cùng hiệu ứng hoa rơi, lấp lánh."], ["Lịch âm tự động", "Tự ghi “Tức ngày… tháng… năm…” theo giờ Việt Nam."], ["Chỉ đường & thêm vào lịch", "Một chạm mở Google Maps hoặc lưu sự kiện vào lịch điện thoại."]],
    demo: <PhoneDemo template="hong-hy" at={2} />,
  },
  {
    id: "tuong-tac", eyebrow: "Khách tương tác", title: "Biết ai đến, nhận lời chúc, nhận quà mừng",
    text: "Khách xác nhận tham dự, để lại lời chúc và quét mã mừng ngay trên thiệp. Bạn không phải gọi điện hỏi từng người.",
    items: [["Xác nhận tham dự", "Có đến không, đi mấy người, khách nhà trai hay nhà gái."], ["Sổ lưu bút", "Lời chúc hiện ngay trên thiệp, bạn ẩn được lời chúc không phù hợp."], ["Mã VietQR mừng cưới", "Chuẩn NAPAS, quét bằng ứng dụng ngân hàng nào cũng được, tiền vào thẳng tài khoản của bạn."], ["Đếm ngược & lịch tháng", "Nhắc khách ngày vui đang đến gần."]],
    demo: <PhoneDemo template="han-thanh" at={6} />,
  },
];

const PAPER: [string, string | boolean, string | boolean][] = [
  ["Chi phí", "Miễn phí hoặc một lần cho cả tài khoản", "Theo số lượng thiệp in"],
  ["Thời gian chuẩn bị", "Khoảng 10 phút", "Vài ngày đến vài tuần"],
  ["Gửi khách ở xa", true, false],
  ["Sửa sau khi đã gửi", true, false],
  ["Khách xác nhận tham dự", true, false],
  ["Chỉ đường, lịch âm, nhạc, album ảnh", true, false],
  ["Mã QR mừng", true, false],
  ["Cảm giác cầm trên tay", false, true],
];

export default function Page() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="blob blob-1" aria-hidden="true" />
        <div className="container-x relative py-12 text-center sm:py-16">
          <p className="eyebrow">Tính năng</p>
          <h1 className="font-display mx-auto mt-2 max-w-3xl text-4xl font-bold sm:text-5xl">Mọi thứ một tấm thiệp mời cần, trong một đường link</h1>
          <p className="muted mx-auto mt-4 max-w-2xl">Mỗi tính năng bật hoặc tắt được trong trình soạn thiệp, tuỳ dịp và tuỳ ý bạn.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/mau-thiep" className="btn btn-primary btn-lg">Chọn mẫu và thử ngay <ArrowRight size={18} /></Link>
            <Link href="/xem-mau/nang-mai" className="btn btn-lg">Xem một thiệp mẫu</Link>
          </div>
          <dl className="stat-row mt-10">
            <div><dt>Mẫu thiệp</dt><dd><TplCount /></dd></div>
            <div><dt>Kiểu trang</dt><dd>{SKINS.length - 1}</dd></div>
            <div><dt>Dịp</dt><dd>{CATEGORIES.length}</dd></div>
            <div><dt>Cài ứng dụng</dt><dd>0</dd></div>
          </dl>
          <nav className="toc mt-8" aria-label="Nhảy tới">
            <a href="#gui-thiep">Gửi cho khách</a><a href="#tuong-tac">Khách tương tác</a><a href="#thiet-ke">Thiết kế</a><a href="#quan-ly">Quản lý</a><a href="#tat-ca">Tất cả tính năng</a>
          </nav>
        </div>
      </section>

      {GROUPS.map((g, i) => (
        <section key={g.id} id={g.id} className="container-x feat-row mt-16 sm:mt-24">
          <Reveal variant={i % 2 ? "right" : "left"} className={i % 2 ? "md:order-2" : ""}>{g.demo}</Reveal>
          <div>
            <Reveal>
              <p className="eyebrow">{g.eyebrow}</p>
              <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">{g.title}</h2>
              <p className="muted mt-3 max-w-xl">{g.text}</p>
            </Reveal>
            <ul className="feat-list mt-7">
              {g.items.map(([h, p], k) => (
                <Reveal as="li" key={h} delay={k * 70}><Check size={18} /><span><b>{h}</b><span className="muted block text-sm">{p}</span></span></Reveal>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section id="thiet-ke" className="container-x feat-row mt-16 sm:mt-24">
        <Reveal variant="left">
          <div className="feat-thumbs">
            {["bia-cuoi", "hong-hy", "nang-mai"].map((id) => (
              <div key={id} className="phone"><div className="phone-screen"><TemplateThumb t={TPLMAP[id]} /><ScreenChrome /></div></div>
            ))}
          </div>
        </Reveal>
        <div>
          <Reveal>
            <p className="eyebrow">Thiết kế</p>
            <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Đẹp ngay từ mẫu, chỉnh được theo ý bạn</h2>
            <p className="muted mt-3 max-w-xl"><TplCount /> mẫu cho {CATEGORIES.length} dịp, mỗi mẫu một kiểu bìa và một kiểu trang riêng. Đổi mẫu lúc nào cũng được, nội dung giữ nguyên.</p>
          </Reveal>
          <ul className="feat-list mt-7">
            {([["8 kiểu trang khác nhau", "Kính trong suốt, giấy cổ điển, tối giản Hàn Quốc, tạp chí, truyền thống đỏ vàng, sang trọng, scrapbook, vui nhộn."], ["Ảnh lớn, căn chỉnh tự do", "Kéo để dời ảnh, phóng to thu nhỏ cho vừa khung bìa và album."], ["Hiệu ứng lung linh", "Ảnh bìa chuyển động chậm, đốm sáng, tên ánh kim, nền ảnh mờ."], ["Ảnh mẫu người Việt", "Áo dài, lễ gia tiên, Tết, chỉ dùng ảnh có giấy phép."]] as [string, string][]).map(([h, p], k) => (
              <Reveal as="li" key={h} delay={k * 70}><Check size={18} /><span><b>{h}</b><span className="muted block text-sm">{p}</span></span></Reveal>
            ))}
          </ul>
          <Link href="/mau-thiep" className="btn mt-7">Xem thư viện mẫu <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section id="quan-ly" className="container-x feat-row mt-16 sm:mt-24">
        <Reveal variant="right" className="md:order-2">
          <div className="dash-mock card" aria-label="Ví dụ trang quản lý thiệp">
            <p className="mega-h">Trang quản lý · ví dụ</p>
            <div className="grid grid-cols-3 gap-3">
              {([["Sẽ đến", "86"], ["Số khách", "142"], ["Lượt xem", "1.204"]] as [string, string][]).map(([k, v]) => <div key={k} className="dash-stat"><b>{v}</b><small>{k}</small></div>)}
            </div>
            <ul className="dash-list">
              {([["Lan Anh", "Sẽ đến · 2 người · Nhà gái"], ["Anh Minh", "Sẽ đến · 1 người · Nhà trai"], ["Cô Hoa", "Chưa chắc"]] as [string, string][]).map(([n, s]) => <li key={n}><b>{n}</b><span className="muted">{s}</span></li>)}
            </ul>
            <div className="flex gap-2"><span className="btn btn-sm">Tải Excel</span><span className="btn btn-sm">Mã QR in thiệp</span></div>
          </div>
        </Reveal>
        <div>
          <Reveal>
            <p className="eyebrow">Quản lý</p>
            <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Theo dõi mọi thứ ở một nơi</h2>
            <p className="muted mt-3 max-w-xl">Số người đến, số khách, lượt xem và lời chúc được cộng tự động. Bạn chỉ việc mở trang quản lý.</p>
          </Reveal>
          <ul className="feat-list mt-7">
            {([["Thống kê người đến", "Tách theo nhà trai, nhà gái; cộng số khách đi cùng."], ["Xuất danh sách ra Excel", "Tải file mở bằng Excel để xếp bàn tiệc (gói Cao cấp)."], ["Mã QR in lên thiệp giấy", "Khách cầm thiệp giấy vẫn quét để xem bản online."], ["Sửa thiệp sau khi gửi", "Đổi giờ, thêm ảnh: link giữ nguyên, khách thấy bản mới."]] as [string, string][]).map(([h, p], k) => (
              <Reveal as="li" key={h} delay={k * 70}><Check size={18} /><span><b>{h}</b><span className="muted block text-sm">{p}</span></span></Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x mt-20 sm:mt-28">
        <Reveal className="text-center">
          <p className="eyebrow">So sánh</p>
          <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Thiệp online hay thiệp giấy?</h2>
          <p className="muted mx-auto mt-3 max-w-xl">Nhiều gia đình dùng cả hai: thiệp giấy cho ông bà, thiệp online cho bạn bè ở xa. Mã QR in trên thiệp giấy nối hai bản với nhau.</p>
        </Reveal>
        <div className="card mx-auto mt-8 max-w-3xl overflow-x-auto">
          <table className="compare">
            <thead><tr><th scope="col" /><th scope="col" className="hl">Thiệp online</th><th scope="col">Thiệp giấy</th></tr></thead>
            <tbody>
              {PAPER.map(([k, a, b]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  {[a, b].map((v, i) => <td key={i} className={i === 0 ? "hl" : ""}>{v === true ? <Check size={18} aria-label="Có" style={{ color: "var(--accent)" }} /> : v === false ? <Minus size={16} aria-label="Không" className="muted" /> : v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="tat-ca" className="container-x mt-20 sm:mt-28">
        <Reveal className="mb-8 text-center">
          <p className="eyebrow">Đầy đủ</p>
          <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Tất cả tính năng</h2>
        </Reveal>
        <FeatureGrid />
      </section>

      <section className="container-x mt-20">
        <Reveal variant="zoom" className="cta-bg relative overflow-hidden rounded-3xl px-6 py-12 text-center text-white sm:px-12">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">Thử ngay, miễn phí</h2>
          <p className="mx-auto mt-2 max-w-lg opacity-90">Chọn một mẫu, điền vài dòng và xem thiệp của bạn trên khung điện thoại.</p>
          <Link href="/mau-thiep" className="btn btn-lg mt-6" style={{ background: "#fff", color: "#d93d66", borderColor: "#fff" }}>Chọn mẫu thiệp <ArrowRight size={18} /></Link>
        </Reveal>
      </section>
    </>
  );
}
