"use client";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES, SKINS, TEMPLATES, TONES, isTemplateHidden, type Effect, type Template } from "@/lib/catalog";
import { TemplateCard } from "./TemplateCard";
import { stripVN } from "@/lib/format";
import { useSettings } from "@/lib/useSettings";
import { autoPopular, isPopular, useTemplateUsage } from "@/lib/useTemplateUsage";

const EFFECTS: [Effect, string][] = [
  ["petals", "Cánh hoa rơi"], ["blossom", "Hoa đào bay"], ["hearts", "Tim bay"], ["confetti", "Pháo giấy"], ["snow", "Tuyết"], ["sparkle", "Lấp lánh"], ["stars", "Trời sao"], ["none", "Không hiệu ứng"],
];
const OPENINGS: [string, string][] = [["envelope", "Phong bì"], ["curtain", "Kéo rèm"], ["seal", "Con dấu"], ["none", "Mở ngay"]];
type Sort = "featured" | "new" | "name";

/** Ô lọc dạng viên thuốc: nhãn mờ + giá trị đậm + mũi tên. Dùng <select> gốc để dễ dùng trên điện thoại. */
function FilterPill({ label, value, onChange, children, active }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode; active?: boolean }) {
  return (
    <label className={`fpill${active ? " on" : ""}`}>
      <span className="fpill-k">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>{children}</select>
      <ChevronDown size={13} aria-hidden="true" />
    </label>
  );
}

export function TemplateGallery({ initialCat, initialSkin = "all" }: { initialCat: string; initialSkin?: string }) {
  const [cat, setCat] = useState(CATEGORIES.some((c) => c.id === initialCat) ? initialCat : "all");
  const [style, setStyle] = useState("all");
  const [skin, setSkinState] = useState(SKINS.some(([k]) => k === initialSkin) ? initialSkin : "all");
  const [more, setMore] = useState(false);
  const setSkin = (k: string) => {
    setSkinState(k);
    const u = new URL(window.location.href);
    k === "all" ? u.searchParams.delete("kieu") : u.searchParams.set("kieu", k);
    window.history.replaceState(null, "", u);
  };
  const [tone, setTone] = useState("all");
  const [mark, setMark] = useState("all");
  const [effect, setEffect] = useState("all");
  const [opening, setOpening] = useState("all");
  const [sort, setSort] = useState<Sort>("featured");
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Áp dụng cài đặt của quản trị viên: ẩn mẫu, gắn nhãn Mới / Phổ biến.
  // "Phổ biến" lấy theo số thiệp thật đã phát hành (hoặc quản trị viên bật/tắt thủ công).
  const { templates: ov } = useSettings();
  const usage = useTemplateUsage();
  const ALL = useMemo(() => {
    const auto = autoPopular(usage);
    return TEMPLATES.filter((t) => !isTemplateHidden(t, ov[t.id])).map((t) => ({ ...t, isNew: ov[t.id]?.isNew ?? t.isNew, popular: isPopular(t.id, ov[t.id], auto), uses: usage[t.id] || 0 }));
  }, [ov, usage]);
  const inCat = useMemo(() => ALL.filter((t) => cat === "all" || t.cat === cat), [ALL, cat]);
  const styles = useMemo(() => Array.from(new Set(inCat.map((t) => t.style))), [inCat]);
  const tones = useMemo(() => TONES.filter((x) => inCat.some((t) => t.tone === x)), [inCat]);

  const list = useMemo(() => {
    const nq = stripVN(q).toLowerCase();
    const out = inCat.filter((t: Template) =>
      (style === "all" || t.style === style) &&
      (skin === "all" || (t.skin || "soft") === skin) &&
      (tone === "all" || t.tone === tone) &&
      (mark === "all" || (mark === "new" ? t.isNew : t.popular)) &&
      (effect === "all" || (t.effect || "none") === effect) &&
      (opening === "all" || (t.opening || "seal") === opening) &&
      (!nq || stripVN(`${t.name} ${t.style} ${t.tone || ""} ${SKINS.find(([k]) => k === (t.skin || "soft"))?.[1] || ""}`).toLowerCase().includes(nq)),
    );
    if (sort === "name") return [...out].sort((a, b) => a.name.localeCompare(b.name, "vi"));
    // Nổi bật: mẫu được dùng thật nhiều hơn đứng trước, sau đó tới mẫu mới.
    const score = (t: Template & { uses?: number }) => (sort === "new" ? (t.isNew ? 1e6 : 0) + (t.uses || 0) : (t.popular ? 1e6 : 0) + (t.uses || 0) * 10 + (t.isNew ? 1 : 0));
    return [...out].sort((a, b) => score(b) - score(a));
  }, [inCat, style, skin, tone, mark, effect, opening, sort, q]);

  const setCatUrl = (c: string) => {
    setCat(c); setStyle("all"); setTone("all");
    const u = new URL(window.location.href);
    c === "all" ? u.searchParams.delete("loai") : u.searchParams.set("loai", c);
    window.history.replaceState(null, "", u);
  };
  const filtered = cat !== "all" || style !== "all" || skin !== "all" || tone !== "all" || mark !== "all" || effect !== "all" || opening !== "all" || !!q;
  const reset = () => { setCatUrl("all"); setSkin("all"); setMark("all"); setEffect("all"); setOpening("all"); setQ(""); setSearchOpen(false); };

  return (
    <>
      <div className="gallery-bar z-20 -mx-4 py-3 sm:-mx-6 md:sticky md:top-16 md:px-6">
        {/* Hàng 1: chọn dịp */}
        <div className="cat-tabs justify-start px-4 md:justify-center md:px-0" role="tablist" aria-label="Loại thiệp">
          <button role="tab" aria-selected={cat === "all"} className={cat === "all" ? "on" : ""} onClick={() => setCatUrl("all")}>Tất cả <span className="cnt">{ALL.length}</span></button>
          {CATEGORIES.map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} className={cat === c.id ? "on" : ""} onClick={() => setCatUrl(c.id)}>{c.short} <span className="cnt">{ALL.filter((t) => t.cat === c.id).length}</span></button>
          ))}
        </div>
        {/* Hàng 2: tìm, sắp xếp, kiểu trang, bộ lọc khác */}
        <div className="gallery-row mt-3 flex items-center gap-2 overflow-x-auto px-4 md:flex-wrap md:justify-center md:overflow-visible md:px-0">
          <div className={`fsearch${searchOpen || q ? " open" : ""}`}>
            <button className="fsearch-btn" onClick={() => { setSearchOpen(true); setTimeout(() => searchRef.current?.focus(), 0); }} aria-label="Tìm mẫu">
              <Search size={15} />
            </button>
            <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => !q && setSearchOpen(false)} placeholder="Tìm theo tên, phong cách…" aria-label="Tìm mẫu" />
            {q && <button className="fsearch-x" onClick={() => { setQ(""); searchRef.current?.focus(); }} aria-label="Xóa tìm kiếm"><X size={13} /></button>}
          </div>
          <FilterPill label="Sắp xếp" value={sort} onChange={(v) => setSort(v as Sort)}>
            <option value="featured">Nổi bật</option>
            <option value="new">Mới nhất</option>
            <option value="name">Tên A–Z</option>
          </FilterPill>
          <FilterPill label="Kiểu trang" value={skin} onChange={setSkin} active={skin !== "all"}>
            <option value="all">Tất cả</option>
            {SKINS.filter(([k]) => inCat.some((t) => (t.skin || "soft") === k)).map(([k, v]) => <option key={k} value={k}>{v} ({inCat.filter((t) => (t.skin || "soft") === k).length})</option>)}
          </FilterPill>
          <button className={`fpill${more || (style !== "all" || tone !== "all" || mark !== "all" || effect !== "all" || opening !== "all") ? " on" : ""}`} onClick={() => setMore((v) => !v)} aria-expanded={more}>
            <SlidersHorizontal size={14} /> Bộ lọc khác{(style !== "all" || tone !== "all" || mark !== "all" || effect !== "all" || opening !== "all") ? " •" : ""}
          </button>
          {filtered && <button className="fpill fpill-reset" onClick={reset}><X size={13} /> Xóa lọc</button>}
        </div>
        {more && (
          <div className="gallery-row mt-2 flex items-center gap-2 overflow-x-auto px-4 md:flex-wrap md:justify-center md:overflow-visible md:px-0">
            <FilterPill label="Phong cách" value={style} onChange={setStyle} active={style !== "all"}>
              <option value="all">Tất cả</option>
              {styles.map((s) => <option key={s} value={s}>{s}</option>)}
            </FilterPill>
            <FilterPill label="Tông màu" value={tone} onChange={setTone} active={tone !== "all"}>
              <option value="all">Tất cả</option>
              {tones.map((s) => <option key={s} value={s}>{s}</option>)}
            </FilterPill>
            <FilterPill label="Nổi bật" value={mark} onChange={setMark} active={mark !== "all"}>
              <option value="all">Tất cả</option>
              <option value="new">Mẫu mới</option>
              <option value="popular">Phổ biến</option>
            </FilterPill>
            <FilterPill label="Hiệu ứng" value={effect} onChange={setEffect} active={effect !== "all"}>
              <option value="all">Tất cả</option>
              {EFFECTS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </FilterPill>
            <FilterPill label="Kiểu mở" value={opening} onChange={setOpening} active={opening !== "all"}>
              <option value="all">Tất cả</option>
              {OPENINGS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </FilterPill>
          </div>
        )}
        <p className="muted mt-2 text-center text-xs" aria-live="polite">{list.length} mẫu</p>
      </div>
      {list.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {list.map((t, i) => <TemplateCard key={t.id} t={t} i={i} />)}
        </div>
      ) : (
        <div className="card mt-8 p-10 text-center">
          <p className="muted">Không có mẫu phù hợp với bộ lọc.</p>
          <button className="btn btn-sm mt-4" onClick={reset}>Xóa bộ lọc</button>
        </div>
      )}
    </>
  );
}
