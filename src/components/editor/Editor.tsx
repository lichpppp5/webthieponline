"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Check, CheckCircle2, Circle, Crown, Eye, ExternalLink, ImagePlus, Loader2, Lock, Music2, PenLine, Play, Plus, Square, Trash2, X, Crop } from "lucide-react";
import { BANKS, CATMAP, MUSIC_LIST, SKINS, TEMPLATES, defaultContent, getTemplate, isTemplateHidden, monogramOf } from "@/lib/catalog";
import { TemplateThumb } from "@/components/invitation/TemplateThumb";
import type { EventItem, Invitation, InvitationContent, InvitationStatus, SectionToggles } from "@/lib/types";
import { lunarText } from "@/lib/lunar";
import { photoBg } from "@/lib/photo";
import { PhotoAdjust } from "./PhotoAdjust";
import { randomId, slugify } from "@/lib/format";
import { mapLimit, prepareImage } from "@/lib/image";
import { musicBox } from "@/lib/music";
import { getApi } from "@/lib/data";
import { InvitationView } from "@/components/invitation/InvitationView";
import { WaxSealPreview } from "@/components/invitation/WaxSeal";
import { Device } from "@/components/site/Device";
import { useToast } from "@/components/site/Toast";
import { DemoBanner } from "@/components/site/DemoBanner";
import { Area, Grid, Panel, Select, Text, Toggle } from "./Fields";
import { PLAN_LABEL, PLAN_RANK, activePlan, limitsOf, planOf } from "@/lib/plans";
import { fmtDate } from "@/lib/format";
import { SITE } from "@/lib/site";
import type { MyAccount, PlanId } from "@/lib/types";
import { useSettings } from "@/lib/useSettings";

/** Khung một bước soạn: neo để nhảy tới, báo bước đang sửa khi bấm / gõ vào (định nghĩa ngoài Editor để ô nhập không bị tạo lại). */
function S({ id, active, onFocus, children }: { id: string; active: string; onFocus: (id: string) => void; children: React.ReactNode }) {
  return <div id={`buoc-${id}`} className={`ed-step${active === id ? " on" : ""}`} onFocusCapture={() => onFocus(id)} onPointerDownCapture={() => onFocus(id)}>{children}</div>;
}

/** Nhãn nhỏ đánh dấu tính năng trả phí. */
function PaidTag({ on }: { on: boolean }) {
  return on
    ? <span className="paid-tag ok" title="Đã mở trong gói của bạn"><Crown size={11} /> Cao cấp</span>
    : <span className="paid-tag" title="Cần nâng cấp tài khoản"><Lock size={11} /> Cao cấp</span>;
}

/** Thẻ cho biết thiệp đang theo gói nào và gói Miễn phí bị giới hạn gì. */
function PlanCard({ plan, acc, photos, compact }: { plan: PlanId; acc: MyAccount | null; photos: number; compact?: boolean }) {
  const free = plan === "free";
  if (!free) return (
    <div className={`plan-card paid${compact ? " compact" : ""}`}>
      <b><Crown size={15} /> Gói {PLAN_LABEL[plan]}</b>
      <span>Đã mở: {photos} ảnh, tải nhạc riêng, xuất Excel, ẩn dòng thương hiệu.{acc?.plan_expires_at ? ` Dùng đến ${fmtDate(acc.plan_expires_at)}.` : ""}</span>
    </div>
  );
  return (
    <div className={`plan-card${compact ? " compact" : ""}`}>
      <b>Gói Miễn phí</b>
      <span>Dùng mọi mẫu, gửi link, xác nhận tham dự, lời chúc, VietQR. Giới hạn: {photos} ảnh, nhạc có sẵn, có dòng “Tạo thiệp tại {SITE.domain}” cuối thiệp.</span>
      <Link href="/nang-cap" target="_blank" className="btn btn-sm btn-primary"><Crown size={14} /> Nâng cấp Cao cấp</Link>
    </div>
  );
}

const emptyEvent = (): EventItem => ({ title: "", date: "", time: "", venue: "", address: "", mapUrl: "" });

export function Editor({ initial, templateId, musicPick }: { initial?: Invitation; templateId?: string; musicPick?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [id, setId] = useState(initial?.id || "");
  const [tpl, setTpl] = useState(initial?.template || getTemplate(templateId || "").id);
  const [c, setC] = useState<InvitationContent>(initial?.content || defaultContent(tpl));
  const [slug, setSlug] = useState(initial?.slug || "");
  const [status, setStatus] = useState<InvitationStatus>(initial?.status || "draft");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<"" | "draft" | "publish">("");
  const [slugState, setSlugState] = useState<"" | "ok" | "taken" | "bad">("");
  const [uploading, setUploading] = useState(0);
  const [tab, setTab] = useState<"form" | "preview">("form");
  const [previewKey, setPreviewKey] = useState(0);
  const t = getTemplate(tpl);
  const cat = CATMAP[t.cat];
  const settings = useSettings();
  // Nhạc đã chọn ở trang xem thiệp mẫu (?nhac=b:<giai điệu> | l:<mã bài kho nhạc> | none): áp dụng cho thiệp mới.
  const pickedMusic = useRef(false);
  useEffect(() => {
    if (initial || !musicPick || pickedMusic.current) return;
    const [k, v] = musicPick.split(":");
    if (k === "b" && MUSIC_LIST.some(([id]) => id === v)) { pickedMusic.current = true; setC((x) => ({ ...x, music: { kind: "builtin", builtin: v, url: "" } })); }
    else if (k === "none") { pickedMusic.current = true; setC((x) => ({ ...x, music: { ...x.music, kind: "none" } })); }
    else if (k === "l") {
      const m = settings.musicLibrary.find((x) => x.id === v);
      if (m) { pickedMusic.current = true; setC((x) => ({ ...x, music: { kind: "library", builtin: m.id, url: m.url } })); }
    }
  }, [initial, musicPick, settings.musicLibrary]);
  // Gói hiệu lực = gói cao hơn giữa gói đã ghi trên thiệp và gói hiện tại của tài khoản
  // (thiệp mới chưa lưu cũng được hưởng ngay gói của tài khoản).
  const [acc, setAcc] = useState<MyAccount | null>(null);
  useEffect(() => { getApi().myAccount().then(setAcc).catch(() => {}); }, []);
  const accPlan = activePlan(acc);
  const plan: PlanId = PLAN_RANK[accPlan] > PLAN_RANK[planOf(initial)] ? accPlan : planOf(initial);
  const limits = limitsOf(settings, plan);
  const MAX_PHOTOS = limits.photos;
  const [adjust, setAdjust] = useState<number | null>(null);

  // auto slug from names for new invitations, until the user edits the link by hand
  const suffix = useRef(randomId(4));
  const [slugTouched, setSlugTouched] = useState(!!initial);
  useEffect(() => {
    if (slugTouched) return;
    const base = slugify(cat.two ? `${c.name1} ${c.name2}` : c.name1) || "thiep";
    setSlug(`${base}-${suffix.current}`);
  }, [c.name1, c.name2, cat.two, slugTouched]);

  // warn before leaving with unsaved changes
  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  // check slug
  const slugTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    clearTimeout(slugTimer.current);
    if (!slug) return setSlugState("");
    if (!/^[a-z0-9][a-z0-9-]{2,60}$/.test(slug)) return setSlugState("bad");
    slugTimer.current = setTimeout(() => {
      getApi().isSlugAvailable(slug, id || undefined).then((ok) => setSlugState(ok ? "ok" : "taken")).catch(() => setSlugState(""));
    }, 400);
  }, [slug, id]);

  const up = (patch: Partial<InvitationContent>) => { setC((x) => ({ ...x, ...patch })); setDirty(true); };
  const upEvent = (i: number, patch: Partial<EventItem>) => up({ events: c.events.map((e, k) => (k === i ? { ...e, ...patch } : e)) });
  const upShow = (k: keyof SectionToggles, v: boolean) => up({ show: { ...c.show, [k]: v } });
  const move = <T,>(arr: T[], i: number, d: number) => { const a = [...arr]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; };

  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    if (files.length > MAX_PHOTOS - c.photos.length) toast(`Gói ${PLAN_LABEL[plan]} tối đa ${MAX_PHOTOS} ảnh. Nâng cấp tài khoản để thêm ảnh.`);
    const list = Array.from(files).slice(0, Math.max(0, MAX_PHOTOS - c.photos.length));
    if (!list.length) return;
    setUploading(list.length);
    const demo = getApi().mode === "demo";
    // Nén từng ảnh trên máy (WebP, cạnh dài 1600px) rồi tải 3 ảnh song song, giữ đúng thứ tự đã chọn.
    const res = await mapLimit(list, 3, async (f) => {
      try {
        const { blob, ext } = await prepareImage(f, { max: demo ? 900 : 1600, quality: demo ? 0.7 : 0.8 });
        return await getApi().uploadFile(blob, "photo", ext);
      } finally { setUploading((n) => n - 1); }
    });
    const urls = res.filter((r): r is string => typeof r === "string");
    const failed = res.length - urls.length;
    if (failed) toast(`${failed} ảnh chưa tải được: ${(res.find((r) => r instanceof Error) as Error).message}`);
    setC((x) => ({ ...x, photos: [...x.photos, ...urls] }));
    setDirty(true);
  };
  const addMusic = async (file: File | undefined) => {
    if (!file) return;
    if (!limits.uploadMusic) return toast("Tải nhạc riêng là tính năng của gói Cao cấp.");
    if (file.size > 10_000_000) return toast("File nhạc tối đa 10 MB");
    setUploading(1);
    try {
      const ext = (file.name.split(".").pop() || "mp3").toLowerCase();
      const url = await getApi().uploadFile(file, "music", ext);
      up({ music: { ...c.music, kind: "upload", url } });
      toast("Đã tải nhạc lên");
    } catch (e) { toast("Chưa tải được nhạc: " + (e as Error).message); }
    setUploading(0);
  };

  const [previewing, setPreviewing] = useState(false);
  const previewMusic = () => {
    if (previewing) { musicBox().stop(); setPreviewing(false); return; }
    const ok = c.music.kind === "upload" || c.music.kind === "library" ? musicBox().playUrl(c.music.url) : musicBox().playBuiltin(c.music.builtin);
    setPreviewing(ok);
  };
  useEffect(() => () => musicBox().stop(), []);

  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const save = async (publish: boolean, silent = false) => {
    const name = c.name1.trim();
    if (silent && (!name || (cat.two && !c.name2.trim()) || slugState === "bad" || slugState === "taken")) return;
    if (!name) { goStep("thong-tin"); return toast(`Hãy nhập ${cat.n1.toLowerCase()}`); }
    if (cat.two && !c.name2.trim()) { goStep("thong-tin"); return toast(`Hãy nhập ${cat.n2!.toLowerCase()}`); }
    if (slugState === "bad") { goStep("link"); return toast("Đường link chỉ gồm chữ thường không dấu, số và dấu gạch ngang"); }
    if (slugState === "taken") { goStep("link"); return toast("Đường link này đã có người dùng, hãy đổi tên khác"); }
    setSaving(publish ? "publish" : "draft");
    const nextStatus: InvitationStatus = publish ? "published" : status;
    try {
      const api = getApi();
      if (id) {
        await api.updateInvitation(id, { template: tpl, category: t.cat, slug, content: c, status: nextStatus });
      } else {
        const inv = await api.createInvitation({ template: tpl, category: t.cat, slug, content: c, status: nextStatus });
        setId(inv.id);
        setDirty(false);
        setStatus(nextStatus);
        toast(publish ? "Đã phát hành thiệp" : "Đã lưu nháp");
        router.replace(publish ? `/thiep/${inv.id}` : `/soan-thiep/${inv.id}`);
        return;
      }
      setStatus(nextStatus);
      setDirty(false);
      setSavedAt(new Date());
      if (!silent) toast(publish ? (status === "published" ? "Đã cập nhật thiệp" : "Đã phát hành thiệp") : "Đã lưu");
      if (publish && status !== "published") router.push(`/thiep/${id}`);
    } catch (e) {
      if (!silent) toast("Chưa lưu được: " + (e as Error).message);
    } finally {
      setSaving("");
    }
  };

  // ===== Các bước soạn: đánh dấu đã xong, nhảy tới mục, cuộn khung xem trước tới đúng phần =====
  type Step = { id: string; label: string; sec?: string; required?: boolean; done: boolean; show?: boolean };
  const steps: Step[] = ([
    { id: "mau", label: "Mẫu thiệp", sec: "", done: true },
    { id: "thong-tin", label: "Thông tin chính", sec: "Invitation", required: true, done: !!c.name1.trim() && (!cat.two || !!c.name2.trim()) },
    { id: "gia-dinh", label: "Gia đình hai bên", sec: "Invitation", done: !!(c.families.a.father || c.families.a.mother || c.families.b.father || c.families.b.mother), show: cat.two },
    { id: "thoi-gian", label: "Thời gian & địa điểm", sec: "When & Where", required: true, done: c.events.some((e) => e.date && (e.venue || e.address)) },
    { id: "anh", label: "Ảnh", sec: "", required: true, done: c.photos.length > 0 },
    { id: "chuyen", label: "Chuyện tình yêu", sec: "Our Story", done: c.story.length > 0, show: cat.two },
    { id: "mung", label: cat.gift, sec: cat.two ? "Wedding Gift" : "Gift", done: c.banks.some((b) => b.bin && b.account) },
    { id: "nhac", label: "Nhạc nền", sec: "", done: c.music.kind !== "none" },
    { id: "hien-thi", label: "Hiển thị các phần", done: true },
    { id: "link", label: "Đường link", required: true, done: !!slug && slugState !== "bad" && slugState !== "taken" },
  ] as Step[]).filter((s) => s.show !== false);
  const req = steps.filter((s) => s.required);
  const pct = Math.round((req.filter((s) => s.done).length / req.length) * 100);
  const previewRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("mau");
  const syncPreview = (stepId: string) => {
    const s = steps.find((x) => x.id === stepId);
    const box = previewRef.current;
    if (!s || s.sec === undefined || !box) return;
    let top = 0;
    if (s.sec) {
      const head = Array.from(box.querySelectorAll<HTMLElement>(".sh")).find((h) => h.querySelector(".sh-en")?.textContent === s.sec);
      const sec = head?.closest<HTMLElement>(".inv-sec");
      if (!sec) return;
      top = sec.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 12;
    }
    box.scrollTo({ top, behavior: "smooth" });
  };
  const goStep = (stepId: string) => {
    setActive(stepId);
    if (tab === "preview") setTab("form");
    setTimeout(() => document.getElementById(`buoc-${stepId}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
    syncPreview(stepId);
  };
  const focusStep = (stepId: string) => { if (stepId !== active) { setActive(stepId); syncPreview(stepId); } };

  // Tự lưu nháp: thiệp đã có (chưa phát hành) tự lưu sau 3 giây ngừng sửa.
  const autoTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    clearTimeout(autoTimer.current);
    if (!dirty || !id || status !== "draft") return;
    autoTimer.current = setTimeout(() => save(false, true), 3000);
    return () => clearTimeout(autoTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c, tpl, slug, dirty, id, status]);

  const [skinFilter, setSkinFilter] = useState("all");

  // Mẫu cũ đã ẩn chỉ hiện nếu thiệp đang dùng đúng mẫu đó.
  const sameCat = TEMPLATES.filter((x) => x.cat === t.cat && (x.id === t.id || !isTemplateHidden(x, settings.templates[x.id])));
  const pickList = sameCat.filter((x) => skinFilter === "all" || x.id === t.id || (x.skin || "soft") === skinFilter);


  return (
    <div className="min-h-screen">
      {/* top bar */}
      <div className="sticky top-0 z-30 border-b backdrop-blur" style={{ borderColor: "var(--line)", background: "color-mix(in srgb, var(--bg) 88%, transparent)" }}>
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4">
          <Link href={id ? `/thiep/${id}` : "/mau-thiep"} className="btn btn-sm btn-ghost" aria-label="Quay lại"><ArrowLeft size={16} /><span className="hidden sm:inline">Quay lại</span></Link>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{(cat.two ? `${c.name1} & ${c.name2}` : c.name1) || "Thiệp mới"}</div>
            <div className="muted flex items-center gap-1.5 text-xs">
              <span className={`inline-block h-1.5 w-1.5 rounded-full`} style={{ background: status === "published" ? "#1f9d5a" : "#d08a00" }} />
              {status === "published" ? "Đã phát hành" : "Nháp"} · {saving ? "Đang lưu…" : dirty ? (status === "draft" && id ? "Sẽ tự lưu…" : "Có thay đổi chưa lưu") : savedAt ? `Đã lưu ${savedAt.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}` : id ? "Đã lưu" : "Chưa lưu"}
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {id && status === "published" && <a href={`/t/${slug}`} target="_blank" rel="noreferrer" className="btn btn-sm btn-ghost hidden md:inline-flex"><ExternalLink size={15} /> Xem thiệp</a>}
            <button className="btn btn-sm hidden sm:inline-flex" onClick={() => save(false)} disabled={!!saving}>{saving === "draft" ? <Loader2 size={15} className="animate-spin" /> : null} Lưu nháp</button>
            <button className="btn btn-sm btn-primary" onClick={() => save(true)} disabled={!!saving}>{saving === "publish" ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} {status === "published" ? "Cập nhật" : "Phát hành"}</button>
          </div>
        </div>
        <div className="ed-progress" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
      </div>

      {/* Các bước trên điện thoại: hàng ngang */}
      <nav className="ed-chips lg:hidden" aria-label="Các bước soạn">
        {steps.map((s) => (
          <button key={s.id} className={`${active === s.id ? "on" : ""}${s.done ? " done" : ""}`} onClick={() => goStep(s.id)}>{s.done ? <Check size={13} /> : null}{s.label}</button>
        ))}
      </nav>

      <div className="ed-layout mx-auto max-w-[1440px] px-4 py-6">
        {/* CÁC BƯỚC (máy tính) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 flex flex-col gap-4">
            <div className="card p-4">
              <div className="flex items-baseline justify-between"><b className="text-sm">Hoàn thành</b><span className="text-sm font-semibold" style={{ color: "var(--accent)" }}>{pct}%</span></div>
              <div className="ed-bar mt-2"><i style={{ width: `${pct}%` }} /></div>
              <p className="muted mt-2 text-xs">{pct === 100 ? "Đủ thông tin để phát hành." : `Còn: ${req.filter((s) => !s.done).map((s) => s.label.toLowerCase()).join(", ")}.`}</p>
            </div>
            <PlanCard plan={plan} acc={acc} photos={MAX_PHOTOS} />
            <nav className="ed-nav" aria-label="Các bước soạn">
              {steps.map((s, i) => (
                <button key={s.id} className={active === s.id ? "on" : ""} onClick={() => goStep(s.id)} aria-current={active === s.id ? "step" : undefined}>
                  {s.done ? <CheckCircle2 size={17} className="ok" /> : <Circle size={17} className="muted" />}
                  <span className="flex-1 truncate">{s.label}</span>
                  {s.required && !s.done && <span className="req">Cần</span>}
                  <span className="muted text-[11px] tabular-nums">{i + 1}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* FORM */}
        <div className={`flex min-w-0 flex-col gap-4 ${tab === "preview" ? "hidden lg:flex" : ""}`}>
          <DemoBanner />
          <div className="lg:hidden"><PlanCard plan={plan} acc={acc} photos={MAX_PHOTOS} compact /></div>

          <S id="mau" active={active} onFocus={focusStep}><Panel title="Mẫu thiệp" hint={`${cat.label} · đang dùng ${t.name}`}>
            <div className="flex flex-wrap gap-1.5">
              <button className={`chip${skinFilter === "all" ? " on" : ""}`} onClick={() => setSkinFilter("all")}>Tất cả ({sameCat.length})</button>
              {SKINS.filter(([k]) => sameCat.some((x) => (x.skin || "soft") === k)).map(([k, v]) => (
                <button key={k} className={`chip${skinFilter === k ? " on" : ""}`} onClick={() => setSkinFilter(k)}>{v}</button>
              ))}
            </div>
            <div className="ed-tpls">
              {pickList.map((x) => (
                <button key={x.id} onClick={() => { setTpl(x.id); setDirty(true); }} className={`ed-tpl${x.id === tpl ? " on" : ""}`} aria-pressed={x.id === tpl} title={x.name}>
                  <span className="ed-tpl-img"><TemplateThumb t={x} live={false} /></span>
                  <span className="truncate">{x.name}</span>
                  {x.id === tpl && <Check size={14} className="ed-tpl-ok" />}
                </button>
              ))}
            </div>
            <p className="hint">Đổi mẫu lúc nào cũng được, nội dung giữ nguyên. <Link href={`/mau-thiep?loai=${t.cat}`} target="_blank" className="underline">Xem thư viện đầy đủ</Link></p>
          </Panel></S>

          <S id="thong-tin" active={active} onFocus={focusStep}><Panel title="Thông tin chính">
            <Grid>
              <Text id="name1" label={cat.n1} value={c.name1} onChange={(v) => up({ name1: v })} maxLength={80} />
              {cat.two ? <Text id="name2" label={cat.n2!} value={c.name2} onChange={(v) => up({ name2: v })} maxLength={80} /> : <Text id="subtitle" label={cat.sub || "Dòng phụ"} value={c.subtitle} onChange={(v) => up({ subtitle: v })} />}
            </Grid>
            <Area id="message" label="Lời mời" value={c.message} onChange={(v) => up({ message: v })} />
            <Text id="closing" label="Lời cảm ơn cuối thiệp" value={c.closing} onChange={(v) => up({ closing: v })} />
            <Text id="dress" label="Trang phục gợi ý (không bắt buộc)" value={c.dressCode} onChange={(v) => up({ dressCode: v })} placeholder="VD: Tông màu pastel" />
            {t.opening !== "none" && (
              <div className="ed-mono">
                <div className="min-w-0 flex-1">
                  <Text id="monogram" label="Chữ trên con dấu sáp mở thiệp" value={c.monogram || ""} onChange={(v) => up({ monogram: v })} maxLength={5}
                    placeholder={`Để trống: tự lấy chữ cái đầu tên (${monogramOf({ ...c, monogram: "" }, t.cat) || "K&A"})`} />
                </div>
                <figure className="ed-mono-prev" title="Con dấu khách sẽ chạm để mở thiệp">
                  <WaxSealPreview t={t} text={monogramOf(c, t.cat)} />
                  <figcaption>Xem trước</figcaption>
                </figure>
              </div>
            )}
          </Panel></S>

          {cat.two && (
            <S id="gia-dinh" active={active} onFocus={focusStep}><Panel title="Gia đình hai bên">
              <Grid>
                {(["a", "b"] as const).map((k) => (
                  <div key={k} className="flex flex-col gap-3 rounded-xl border p-4" style={{ borderColor: "var(--line)" }}>
                    <Text id={`fam-${k}-label`} label="Tên nhóm" value={c.families[k].label} onChange={(v) => up({ families: { ...c.families, [k]: { ...c.families[k], label: v } } })} />
                    <Text id={`fam-${k}-father`} label="Ông" value={c.families[k].father} onChange={(v) => up({ families: { ...c.families, [k]: { ...c.families[k], father: v } } })} />
                    <Text id={`fam-${k}-mother`} label="Bà" value={c.families[k].mother} onChange={(v) => up({ families: { ...c.families, [k]: { ...c.families[k], mother: v } } })} />
                    <Text id={`fam-${k}-addr`} label="Địa chỉ" value={c.families[k].address} onChange={(v) => up({ families: { ...c.families, [k]: { ...c.families[k], address: v } } })} />
                  </div>
                ))}
              </Grid>
            </Panel></S>
          )}

          <S id="thoi-gian" active={active} onFocus={focusStep}><Panel title="Thời gian & địa điểm" right={<button className="btn btn-sm" onClick={() => up({ events: [...c.events, emptyEvent()] })} disabled={c.events.length >= 4}><Plus size={14} /> Thêm buổi</button>}>
            {c.events.map((e, i) => (
              <div key={i} className="flex flex-col gap-3 rounded-xl border p-4" style={{ borderColor: "var(--line)" }}>
                <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr_0.8fr]">
                  <Text id={`ev${i}-title`} label="Tên buổi" value={e.title} onChange={(v) => upEvent(i, { title: v })} placeholder="VD: Lễ Vu Quy, Tiệc Cưới" />
                  <Text id={`ev${i}-date`} label="Ngày" type="date" value={e.date} onChange={(v) => upEvent(i, { date: v })} />
                  <Text id={`ev${i}-time`} label="Giờ" type="time" value={e.time} onChange={(v) => upEvent(i, { time: v })} />
                </div>
                {e.date && <p className="hint -mt-1">{lunarText(e.date)} âm lịch</p>}
                <Grid>
                  <Text id={`ev${i}-venue`} label="Nơi tổ chức" value={e.venue} onChange={(v) => upEvent(i, { venue: v })} placeholder="Tên nhà hàng, sảnh" />
                  <Text id={`ev${i}-addr`} label="Địa chỉ" value={e.address} onChange={(v) => upEvent(i, { address: v })} />
                </Grid>
                <Text id={`ev${i}-map`} label="Link Google Maps (không bắt buộc)" value={e.mapUrl} onChange={(v) => upEvent(i, { mapUrl: v })} placeholder="https://maps.app.goo.gl/…" hint="Để trống thì nút Chỉ đường sẽ tìm theo địa chỉ." maxLength={500} />
                <div className="flex gap-2">
                  <button className="btn btn-sm btn-ghost" onClick={() => up({ events: move(c.events, i, -1) })} disabled={i === 0} aria-label="Lên"><ArrowUp size={14} /></button>
                  <button className="btn btn-sm btn-ghost" onClick={() => up({ events: move(c.events, i, 1) })} disabled={i === c.events.length - 1} aria-label="Xuống"><ArrowDown size={14} /></button>
                  {c.events.length > 1 && <button className="btn btn-sm btn-ghost ml-auto" onClick={() => up({ events: c.events.filter((_, k) => k !== i) })}><Trash2 size={14} /> Xóa buổi</button>}
                </div>
              </div>
            ))}
          </Panel></S>

          <S id="anh" active={active} onFocus={focusStep}><Panel title="Ảnh" hint={`${c.photos.length}/${MAX_PHOTOS} ảnh (gói ${PLAN_LABEL[plan]}) · ảnh đầu tiên làm ảnh bìa`}>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
              {c.photos.map((p, i) => (
                <div key={p + i} className="group relative aspect-square overflow-hidden rounded-xl border" style={{ borderColor: "var(--line)" }}>
                  <button className="absolute inset-0 cursor-pointer overflow-hidden" onClick={() => setAdjust(i)} aria-label={`Căn chỉnh ảnh ${i + 1}`} title="Căn vị trí, phóng to / thu nhỏ"><span className="absolute inset-0" style={photoBg(p)} /></button>
                  {i === 0 && <span className="pointer-events-none absolute left-1.5 top-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white">Ảnh bìa</span>}
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/60 to-transparent p-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                    <button className="rounded bg-white/90 p-1 text-black" onClick={() => up({ photos: move(c.photos, i, -1) })} aria-label="Dời lên trước"><ArrowLeft size={12} /></button>
                    <button className="rounded bg-white/90 p-1 text-black" onClick={() => setAdjust(i)} aria-label="Căn chỉnh ảnh"><Crop size={12} /></button>
                    <button className="rounded bg-white/90 p-1 text-black" onClick={() => up({ photos: c.photos.filter((_, k) => k !== i) })} aria-label="Xóa ảnh"><X size={12} /></button>
                  </div>
                </div>
              ))}
              {uploading > 0 && Array.from({ length: uploading }, (_, i) => <div key={"u" + i} className="grid aspect-square place-items-center rounded-xl border" style={{ borderColor: "var(--line)" }}><Loader2 className="muted animate-spin" size={18} /></div>)}
              {c.photos.length < MAX_PHOTOS && (
                <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed text-center text-xs muted transition hover:opacity-80" style={{ borderColor: "var(--line)" }}>
                  <span className="flex flex-col items-center gap-1"><ImagePlus size={20} /> Thêm ảnh</span>
                  <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
                </label>
              )}
            </div>
            {c.photos.length >= MAX_PHOTOS && plan === "free" && (
              <p className="plan-note"><Lock size={14} /> Đã đủ {MAX_PHOTOS} ảnh của gói Miễn phí. Gói Cao cấp cho tối đa {limitsOf(settings, "premium").photos} ảnh mỗi thiệp. <Link href="/nang-cap" target="_blank" className="underline">Nâng cấp</Link></p>
            )}
            <p className="hint">Bấm vào ảnh để căn vị trí và phóng to / thu nhỏ cho vừa khung. Ảnh được thu nhỏ dung lượng tự động trước khi tải lên; ảnh dọc hiển thị đẹp nhất.</p>
            {adjust !== null && c.photos[adjust] && (
              <PhotoAdjust url={c.photos[adjust]} isCover={adjust === 0} onClose={() => setAdjust(null)}
                onSave={(u) => up({ photos: c.photos.map((x, k) => (k === adjust ? u : x)) })} />
            )}
          </Panel></S>

          {cat.two && (
            <S id="chuyen" active={active} onFocus={focusStep}><Panel title="Chuyện tình yêu" defaultOpen={false} right={<button className="btn btn-sm" onClick={() => up({ story: [...c.story, { date: "", title: "", text: "" }] })} disabled={c.story.length >= 8}><Plus size={14} /> Thêm mốc</button>}>
              {c.story.length === 0 && <p className="muted text-sm">Thêm vài mốc đáng nhớ: lần đầu gặp, chuyến đi đầu tiên, lời cầu hôn…</p>}
              {c.story.map((s, i) => (
                <div key={i} className="flex flex-col gap-3 rounded-xl border p-4" style={{ borderColor: "var(--line)" }}>
                  <div className="grid gap-3 sm:grid-cols-[0.6fr_1.4fr]">
                    <Text id={`st${i}-d`} label="Thời gian" value={s.date} onChange={(v) => up({ story: c.story.map((x, k) => (k === i ? { ...x, date: v } : x)) })} placeholder="2021" />
                    <Text id={`st${i}-t`} label="Tiêu đề" value={s.title} onChange={(v) => up({ story: c.story.map((x, k) => (k === i ? { ...x, title: v } : x)) })} />
                  </div>
                  <Area id={`st${i}-x`} label="Kể ngắn" rows={2} value={s.text} onChange={(v) => up({ story: c.story.map((x, k) => (k === i ? { ...x, text: v } : x)) })} />
                  <button className="btn btn-sm btn-ghost self-start" onClick={() => up({ story: c.story.filter((_, k) => k !== i) })}><Trash2 size={14} /> Xóa mốc</button>
                </div>
              ))}
            </Panel></S>
          )}

          <S id="mung" active={active} onFocus={focusStep}><Panel title={`${cat.gift} · mã VietQR`} defaultOpen={c.banks.length > 0} right={<button className="btn btn-sm" onClick={() => up({ banks: [...c.banks, { label: "", bin: "", account: "", holder: "" }], show: { ...c.show, gift: true } })} disabled={c.banks.length >= 3}><Plus size={14} /> Thêm tài khoản</button>}>
            {c.banks.length === 0 && <p className="muted text-sm">Thêm tài khoản để khách quét mã gửi quà mừng. Mã QR được tạo ngay trên thiệp.</p>}
            {c.banks.map((b, i) => (
              <div key={i} className="flex flex-col gap-3 rounded-xl border p-4" style={{ borderColor: "var(--line)" }}>
                <Grid>
                  <Text id={`bk${i}-l`} label="Tiêu đề" value={b.label} onChange={(v) => up({ banks: c.banks.map((x, k) => (k === i ? { ...x, label: v } : x)) })} placeholder="VD: Mừng cưới chú rể" />
                  <Select id={`bk${i}-b`} label="Ngân hàng" value={b.bin} onChange={(v) => up({ banks: c.banks.map((x, k) => (k === i ? { ...x, bin: v } : x)) })} options={[["", "Chọn ngân hàng"], ...BANKS]} />
                  <Text id={`bk${i}-a`} label="Số tài khoản" value={b.account} onChange={(v) => up({ banks: c.banks.map((x, k) => (k === i ? { ...x, account: v.replace(/[^\d]/g, "") } : x)) })} />
                  <Text id={`bk${i}-h`} label="Chủ tài khoản" value={b.holder} onChange={(v) => up({ banks: c.banks.map((x, k) => (k === i ? { ...x, holder: v.toUpperCase() } : x)) })} />
                </Grid>
                <button className="btn btn-sm btn-ghost self-start" onClick={() => up({ banks: c.banks.filter((_, k) => k !== i) })}><Trash2 size={14} /> Xóa tài khoản</button>
              </div>
            ))}
          </Panel></S>

          <S id="nhac" active={active} onFocus={focusStep}><Panel title="Nhạc nền" defaultOpen={false}>
            <div className="flex flex-wrap gap-2">
              {([["builtin", "Nhạc có sẵn"], ...(settings.musicLibrary.length ? [["library", "Kho nhạc mẫu"]] : []), ["upload", "Tải nhạc của bạn"], ["none", "Không dùng nhạc"]] as ["builtin" | "library" | "upload" | "none", string][]).map(([k, l]) => (
                <button key={k} className="btn btn-sm" style={c.music.kind === k ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined}
                  onClick={() => up({ music: k === "library" ? { kind: "library", builtin: settings.musicLibrary[0].id, url: settings.musicLibrary[0].url } : { ...c.music, kind: k, url: k === "upload" && c.music.kind === "upload" ? c.music.url : k === "upload" ? "" : c.music.url } })}>
                  {l}{k === "upload" && <PaidTag on={limits.uploadMusic} />}
                </button>
              ))}
            </div>
            {c.music.kind === "builtin" && <Select id="music" label="Giai điệu" value={c.music.builtin} onChange={(v) => up({ music: { ...c.music, builtin: v } })} options={MUSIC_LIST} />}
            {c.music.kind === "library" && (
              <Select id="music-lib" label="Bài nhạc (miễn phí cho mọi gói)" value={settings.musicLibrary.find((m) => m.url === c.music.url)?.id || ""}
                onChange={(v) => { const m = settings.musicLibrary.find((x) => x.id === v); if (m) up({ music: { kind: "library", builtin: m.id, url: m.url } }); }}
                options={[...(settings.musicLibrary.some((m) => m.url === c.music.url) ? [] : [["", "Chọn bài…"] as [string, string]]), ...settings.musicLibrary.map((m) => [m.id, m.name] as [string, string])]} />
            )}
            {c.music.kind === "upload" && !limits.uploadMusic && c.music.url === "" && (
              <p className="plan-note"><Lock size={14} /> Tải nhạc riêng thuộc gói Cao cấp. Gói Miễn phí dùng các giai điệu có sẵn. <Link href="/nang-cap" target={id ? undefined : "_blank"} className="underline">Nâng cấp tài khoản</Link></p>
            )}
            {c.music.kind === "upload" && (limits.uploadMusic || c.music.url !== "") && (
              <div className="flex flex-wrap items-center gap-3">
                <label className="btn btn-sm cursor-pointer"><Music2 size={14} /> Chọn file MP3<input type="file" accept="audio/*" className="sr-only" onChange={(e) => { addMusic(e.target.files?.[0]); e.target.value = ""; }} /></label>
                <span className="muted text-sm">{c.music.url ? "Đã có nhạc" : "Chưa có file"}</span>
              </div>
            )}
            {c.music.kind !== "none" && (c.music.kind === "builtin" || c.music.url) && (
              <button className="btn btn-sm self-start" onClick={previewMusic}>{previewing ? <><Square size={14} /> Dừng</> : <><Play size={14} /> Nghe thử</>}</button>
            )}
            <p className="hint">Nhạc bật khi khách bấm mở phong bì. Trình duyệt không cho tự phát nhạc trước khi khách chạm vào trang.</p>
          </Panel></S>

          <S id="hien-thi" active={active} onFocus={focusStep}><Panel title="Hiển thị các phần" defaultOpen={false}>
            <div className="grid gap-2 sm:grid-cols-2">
              {([
                ["envelope", "Phong bì mở thiệp"], ["calendar", "Lịch tháng"], ["countdown", "Đếm ngược"], ...(cat.two ? [["story", "Chuyện tình yêu"]] : []),
                ["album", "Album ảnh"], ["rsvp", "Xác nhận tham dự"], ["wishes", "Sổ lưu bút"], ["gift", cat.gift], ["backdrop", "Nền ảnh mờ trong suốt"],
              ] as [keyof SectionToggles, string][]).map(([k, l]) => <Toggle key={k} id={`show-${k}`} label={l} checked={c.show[k] ?? (k === "backdrop" && t.skin === "glass")} onChange={(v) => upShow(k, v)} />)}
            </div>
          </Panel></S>

          <S id="link" active={active} onFocus={focusStep}><Panel title="Đường link thiệp">
            <label className="label" htmlFor="slug">
              Đường link
              <div className="flex items-center overflow-hidden rounded-xl border" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
                <span className="muted whitespace-nowrap pl-3.5 text-sm">…/t/</span>
                <input id="slug" className="w-full bg-transparent px-1 py-2.5 text-[15px] outline-none" value={slug} maxLength={60} onChange={(e) => { setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")); setSlugTouched(true); setDirty(true); }} />
              </div>
              <span className="hint" style={slugState === "taken" || slugState === "bad" ? { color: "var(--accent)" } : undefined}>
                {slugState === "ok" && "Link dùng được."}
                {slugState === "taken" && "Link này đã có người dùng."}
                {slugState === "bad" && "Chỉ dùng chữ thường không dấu, số, dấu gạch ngang; từ 3 ký tự."}
                {!slugState && "Chữ thường không dấu, số và dấu gạch ngang."}
              </span>
            </label>
          </Panel></S>
          <div className="h-20 lg:hidden" aria-hidden="true" />
        </div>

        {/* PREVIEW */}
        <div className={`${tab === "form" ? "hidden lg:block" : ""}`}>
          <div className="lg:sticky lg:top-24">
            <div className="mb-3 flex items-center justify-between">
              <span className="muted text-xs font-semibold uppercase tracking-wider">Xem trước</span>
              <span className="flex gap-1">
                <button className="btn btn-sm btn-ghost" onClick={() => syncPreview(active)} title="Cuộn tới phần đang sửa">Phần đang sửa</button>
                <button className="btn btn-sm btn-ghost" onClick={() => setPreviewKey((k) => k + 1)}>Về đầu</button>
              </span>
            </div>
            <Device key={previewKey} scrollRef={previewRef} className="mx-auto w-full max-w-[400px]" style={{ height: "calc(100vh - 200px)", maxHeight: 780, minHeight: 520 }}>
              <InvitationView content={c} templateId={tpl} mode="preview" showBrand={!limits.hideBrand} />
            </Device>
            {!limits.hideBrand && <p className="muted mt-2 text-center text-xs">Gói Miễn phí: cuối thiệp có dòng “Tạo thiệp tại {SITE.domain}”. <Link href="/nang-cap" target="_blank" className="underline">Ẩn dòng này</Link></p>}
          </div>
        </div>
      </div>
      {/* Thanh dưới cùng trên điện thoại */}
      <div className="ed-bottom lg:hidden">
        <div className="ed-seg">
          <button className={tab === "form" ? "on" : ""} onClick={() => setTab("form")}><PenLine size={15} /> Soạn</button>
          <button className={tab === "preview" ? "on" : ""} onClick={() => setTab("preview")}><Eye size={15} /> Xem</button>
        </div>
        <button className="btn btn-sm" onClick={() => save(false)} disabled={!!saving}>{saving === "draft" ? <Loader2 size={15} className="animate-spin" /> : null} Lưu</button>
        <button className="btn btn-sm btn-primary" onClick={() => save(true)} disabled={!!saving}>{saving === "publish" ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} {status === "published" ? "Cập nhật" : "Phát hành"}</button>
      </div>
    </div>
  );
}
