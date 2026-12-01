"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { CATEGORIES, TEMPLATES, isTemplateHidden } from "@/lib/catalog";
import type { CategoryId } from "@/lib/types";
import { useSettings } from "@/lib/useSettings";
import { TemplateCard } from "@/components/site/TemplateCard";
import { CAT_SHOW } from "./CategoryShowcase";

/** Mẫu nổi bật theo từng dịp, chuyển bằng tab. Mẫu mới (có ảnh) lên trước. */
export function TemplateTabs() {
  const [cat, setCat] = useState<CategoryId>("cuoi");
  const { templates } = useSettings();
  const list = useMemo(
    () => TEMPLATES.filter((t) => t.cat === cat && !isTemplateHidden(t, templates[t.id]))
      .sort((a, b) => Number(!!b.photos?.length) - Number(!!a.photos?.length))
      .slice(0, 4),
    [cat, templates],
  );
  return (
    <section className="container-x mt-24" aria-labelledby="tabs-title">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Mẫu thiệp</p>
          <h2 id="tabs-title" className="font-display mt-2 text-3xl font-bold sm:text-4xl">Mẫu nổi bật theo dịp</h2>
        </div>
        <Link href={`/mau-thiep?loai=${cat}`} className="btn">Xem tất cả mẫu {CAT_SHOW[cat].title.toLowerCase()} <ArrowRight size={16} /></Link>
      </div>
      <div className="cat-tabs" role="tablist" aria-label="Loại thiệp">
        {CATEGORIES.map((c) => (
          <button key={c.id} role="tab" aria-selected={cat === c.id} className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>
            {CAT_SHOW[c.id].title}
          </button>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4" role="tabpanel">
        {list.map((t, i) => <TemplateCard key={t.id} t={t} i={i} />)}
      </div>
    </section>
  );
}
