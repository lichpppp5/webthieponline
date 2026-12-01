import type { Metadata } from "next";
import { TemplateGallery } from "@/components/site/TemplateGallery";
import { Petals } from "@/components/home/Petals";
import { TplCount } from "@/components/site/TplCount";

export const metadata: Metadata = { title: "Mẫu thiệp", description: "Thư viện mẫu thiệp cưới, sinh nhật, thôi nôi, khai trương, tân gia và sự kiện." };

export default async function Page({ searchParams }: { searchParams: Promise<{ loai?: string; kieu?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="blob blob-1" aria-hidden="true" />
        <div className="blob blob-2" aria-hidden="true" />
        <Petals count={12} />
        <div className="container-x relative flex flex-col items-center py-6 text-center sm:py-12">
          <span className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium" style={{ borderColor: "var(--line)", background: "color-mix(in srgb, var(--card) 85%, transparent)", color: "var(--accent)" }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--gold)" }} /> Thư viện <b><TplCount /></b> mẫu thiệp
          </span>
          <h1 className="font-display mt-3 text-[30px] font-medium leading-[1.05] sm:mt-4 sm:text-5xl">
            Chọn mẫu thiệp
            <span className="font-script mt-1 block text-[34px] sm:text-[58px]" style={{ color: "var(--accent)" }}>hợp với ngày vui của bạn</span>
          </h1>
          <p className="muted mt-4 hidden max-w-xl text-[15px] leading-relaxed sm:block">
            Từ sắc đỏ truyền thống, hoa lá dịu dàng đến phong cách tạp chí hiện đại. Mỗi mẫu là một cách kể riêng, và bạn có thể <b style={{ color: "var(--fg)" }}>đổi mẫu bất cứ lúc nào</b> mà không mất nội dung.
          </p>
        </div>
      </section>
      <div className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6">
        <TemplateGallery initialCat={sp.loai || "all"} initialSkin={sp.kieu || "all"} />
      </div>
    </>
  );
}
