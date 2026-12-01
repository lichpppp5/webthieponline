import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { Petals } from "@/components/home/Petals";
import { HeroPhone } from "@/components/home/HeroPhone";
import { FeatureGrid } from "@/components/home/Features";
import { TemplateCard } from "@/components/site/TemplateCard";
import { PricingCards } from "@/components/site/PricingCards";
import { TplCount } from "@/components/site/TplCount";
import { CATEGORIES, TEMPLATES } from "@/lib/catalog";
import { Faq } from "@/components/home/Faq";

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="hero-bg" aria-hidden="true">
          <span className="blob blob-1" /><span className="blob blob-2" /><span className="blob blob-3" />
        </div>
        <Petals />
        <div className="container-x relative grid items-center gap-12 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div className="flex flex-col gap-6">
            <span className="fu eyebrow inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 shadow-soft" style={{ background: "color-mix(in srgb, var(--card) 85%, transparent)", ["--d" as string]: "0ms" }}>
              <Sparkles size={14} /> Thiệp cưới · sinh nhật · thôi nôi · khai trương
            </span>
            <h1 className="fu font-display text-[40px] font-bold leading-[1.08] tracking-tight sm:text-[56px]" style={{ ["--d" as string]: "120ms" }}>
              Một tấm thiệp, <span className="text-shine font-script text-[1.15em] font-normal">trăm lời mời</span> riêng.
            </h1>
            <p className="fu muted max-w-xl text-lg leading-relaxed" style={{ ["--d" as string]: "240ms" }}>
              Tạo thiệp mời online trong 10 phút. Mỗi khách nhận một link có tên mình, xem lịch âm dương, chỉ đường, xác nhận tham dự và gửi lời chúc ngay trên điện thoại.
            </p>
            <div className="fu flex flex-wrap gap-3" style={{ ["--d" as string]: "360ms" }}>
              <Link href="/mau-thiep" className="btn btn-primary btn-lg">Chọn mẫu & bắt đầu <ArrowRight size={18} /></Link>
              <Link href="/xem-mau/hong-diep" className="btn btn-lg">Xem thiệp mẫu</Link>
            </div>
            <ul className="fu muted flex flex-wrap gap-x-5 gap-y-2 text-sm" style={{ ["--d" as string]: "480ms" }}>
              {["Miễn phí để bắt đầu", "Không cần cài app", "Sửa thiệp bất cứ lúc nào"].map((x) => (
                <li key={x} className="flex items-center gap-1.5"><Check size={16} style={{ color: "var(--accent)" }} /> {x}</li>
              ))}
            </ul>
          </div>
          <div className="fu" style={{ ["--d" as string]: "300ms" }}><HeroPhone /></div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-x">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.id} delay={i * 70} variant="zoom">
              <Link href={`/mau-thiep?loai=${c.id}`} className="card card-hover flex h-full flex-col gap-1 p-4">
                <span className="font-semibold">{c.short}</span>
                <span className="muted text-xs"><TplCount cat={c.id} /> mẫu</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* TEMPLATES */}
      <section className="container-x mt-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <Reveal>
            <p className="eyebrow">Mẫu thiệp</p>
            <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Chọn phong cách của bạn</h2>
          </Reveal>
          <Link href="/mau-thiep" className="btn">Xem tất cả <TplCount /> mẫu <ArrowRight size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {TEMPLATES.filter((t) => t.cat === "cuoi").slice(0, 4).map((t, i) => <TemplateCard key={t.id} t={t} i={i} />)}
        </div>
      </section>

      {/* STEPS */}
      <section className="container-x mt-24">
        <Reveal>
          <p className="eyebrow">Cách làm</p>
          <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Ba bước là xong</h2>
        </Reveal>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["Chọn mẫu", "Mẫu cho cưới, sinh nhật, thôi nôi, khai trương, tân gia và sự kiện. Đổi mẫu lúc nào cũng được, nội dung giữ nguyên."],
            ["Điền thông tin", "Tên, gia đình, giờ, địa điểm, ảnh, nhạc, tài khoản mừng. Xem trước ngay trên khung điện thoại."],
            ["Gửi & theo dõi", "Tạo link riêng cho từng khách, gửi qua Zalo. Xem ai sẽ đến và đọc lời chúc."],
          ].map(([h, p], i) => (
            <Reveal as="li" key={h} delay={i * 120} className="card card-hover relative p-6">
              <span className="step-num font-display text-5xl font-bold">{i + 1}</span>
              <h3 className="mt-2 text-lg font-semibold">{h}</h3>
              <p className="muted mt-1 text-sm leading-relaxed">{p}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* FEATURES */}
      <section className="container-x mt-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <Reveal>
            <p className="eyebrow">Tính năng</p>
            <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Mọi thứ một tấm thiệp cần</h2>
          </Reveal>
          <Link href="/tinh-nang" className="btn">Tất cả tính năng <ArrowRight size={16} /></Link>
        </div>
        <FeatureGrid limit={6} />
      </section>

      {/* PRICING TEASER */}
      <section className="container-x mt-24">
        <PricingCards teaser />
      </section>

      {/* FAQ */}
      <section className="container-x mt-24 grid gap-10 md:grid-cols-[1fr_1.6fr]">
        <Reveal variant="left">
          <p className="eyebrow">Hỏi đáp</p>
          <h2 className="font-display mt-2 text-3xl font-bold sm:text-4xl">Câu hỏi thường gặp</h2>
          <p className="muted mt-3">Chưa thấy câu trả lời? <Link href="/lien-he" className="underline">Nhắn cho chúng tôi</Link>.</p>
        </Reveal>
        <Faq />
      </section>

      {/* CTA */}
      <section className="container-x mt-24">
        <Reveal variant="zoom" className="cta-bg relative overflow-hidden rounded-3xl px-6 py-14 text-center text-white shadow-lift sm:px-12">
          <Petals count={10} />
          <div className="relative">
            <p className="font-script text-4xl">Ngày vui sắp đến</p>
            <h2 className="font-display mx-auto mt-2 max-w-2xl text-3xl font-bold sm:text-4xl">Gửi tấm thiệp đầu tiên ngay hôm nay</h2>
            <Link href="/mau-thiep" className="btn btn-lg mt-8" style={{ background: "#fff", color: "#d93d66", borderColor: "#fff" }}>Tạo thiệp miễn phí <ArrowRight size={18} /></Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
