"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, Check, ImagePlus, Loader2, Music2, Play, Plus, Square, Trash2, X, Crop } from "lucide-react";
import { BANKS, CATMAP, MUSIC_LIST, TEMPLATES, defaultContent, getTemplate, isTemplateHidden } from "@/lib/catalog";
import type { EventItem, Invitation, InvitationContent, InvitationStatus, SectionToggles } from "@/lib/types";
import { lunarText } from "@/lib/lunar";
import { photoBg } from "@/lib/photo";
import { PhotoAdjust } from "./PhotoAdjust";
import { randomId, slugify } from "@/lib/format";
import { resizeImage } from "@/lib/image";
import { musicBox } from "@/lib/music";
import { getApi } from "@/lib/data";
import { InvitationView } from "@/components/invitation/InvitationView";
import { useToast } from "@/components/site/Toast";
import { DemoBanner } from "@/components/site/DemoBanner";
import { Area, Grid, Panel, Select, Text, Toggle } from "./Fields";
import { PLAN_LABEL, limitsOf, planOf } from "@/lib/plans";
import { useSettings } from "@/lib/useSettings";

const emptyEvent = (): EventItem => ({ title: "", date: "", time: "", venue: "", address: "", mapUrl: "" });

export function Editor({ initial, templateId }: { initial?: Invitation; templateId?: string }) {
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
  const plan = planOf(initial);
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
    if (files.length > MAX_PHOTOS - c.photos.length) toast(`Gói ${PLAN_LABEL[plan]} tối đa ${MAX_PHOTOS} ảnh. Nâng cấp thiệp để thêm ảnh.`);
    const list = Array.from(files).slice(0, Math.max(0, MAX_PHOTOS - c.photos.length));
    if (!list.length) return;
    setUploading(list.length);
    const urls: string[] = [];
    for (const f of list) {
      try {
        const blob = await resizeImage(f, getApi().mode === "demo" ? 900 : 1600, getApi().mode === "demo" ? 0.7 : 0.82);
        urls.push(await getApi().uploadFile(blob, "photo", "jpg"));
      } catch (e) { toast("Một ảnh chưa tải được: " + (e as Error).message); }
      setUploading((n) => n - 1);
    }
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
    const ok = c.music.kind === "upload" ? musicBox().playUrl(c.music.url) : musicBox().playBuiltin(c.music.builtin);
    setPreviewing(ok);
  };
  useEffect(() => () => musicBox().stop(), []);

  const save = async (publish: boolean) => {
    const name = c.name1.trim();
    if (!name) return toast(`Hãy nhập ${cat.n1.toLowerCase()}`);
    if (cat.two && !c.name2.trim()) return toast(`Hãy nhập ${cat.n2!.toLowerCase()}`);
    if (slugState === "bad") return toast("Đường link chỉ gồm chữ thường không dấu, số và dấu gạch ngang");
    if (slugState === "taken") return toast("Đường link này đã có người dùng, hãy đổi tên khác");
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
      toast(publish ? (status === "published" ? "Đã cập nhật thiệp" : "Đã phát hành thiệp") : "Đã lưu");
      if (publish && status !== "published") router.push(`/thiep/${id}`);
    } catch (e) {
      toast("Chưa lưu được: " + (e as Error).message);
    } finally {
      setSaving("");
    }
  };

  // Mẫu cũ đã ẩn chỉ hiện nếu thiệp đang dùng đúng mẫu đó.
  const sameCat = TEMPLATES.filter((x) => x.cat === t.cat && (x.id === t.id || !isTemplateHidden(x, settings.templates[x.id])));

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
              {status === "published" ? "Đã phát hành" : "Nháp"} · {dirty ? "Có thay đổi chưa lưu" : id ? "Đã lưu" : "Chưa lưu"}
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="flex rounded-lg border p-0.5 lg:hidden" style={{ borderColor: "var(--line)" }}>
              {(["form", "preview"] as const).map((k) => (
                <button key={k} className="rounded-md px-2.5 py-1 text-xs font-semibold" style={tab === k ? { background: "var(--fg)", color: "var(--bg)" } : undefined} onClick={() => setTab(k)}>{k === "form" ? "Soạn" : "Xem"}</button>
              ))}
            </div>
            <button className="btn btn-sm hidden sm:inline-flex" onClick={() => save(false)} disabled={!!saving}>{saving === "draft" ? <Loader2 size={15} className="animate-spin" /> : null} Lưu nháp</button>
            <button className="btn btn-sm btn-primary" onClick={() => save(true)} disabled={!!saving}>{saving === "publish" ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} {status === "published" ? "Cập nhật" : "Phát hành"}</button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* FORM */}
        <div className={`flex min-w-0 flex-col gap-4 ${tab === "preview" ? "hidden lg:flex" : ""}`}>
          <DemoBanner />

          <Panel title="Mẫu thiệp" hint={cat.label}>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {sameCat.map((x) => (
                <button key={x.id} onClick={() => { setTpl(x.id); setDirty(true); }} className="w-24 shrink-0 overflow-hidden rounded-xl border-2 text-left transition" style={{ borderColor: x.id === tpl ? "var(--accent)" : "var(--line)" }} aria-pressed={x.id === tpl}>
                  <div className="h-16" style={{ background: x.cover }} />
                  <div className="truncate px-2 py-1.5 text-xs font-medium">{x.name}</div>
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Thông tin chính">
            <Grid>
              <Text id="name1" label={cat.n1} value={c.name1} onChange={(v) => up({ name1: v })} maxLength={80} />
              {cat.two ? <Text id="name2" label={cat.n2!} value={c.name2} onChange={(v) => up({ name2: v })} maxLength={80} /> : <Text id="subtitle" label={cat.sub || "Dòng phụ"} value={c.subtitle} onChange={(v) => up({ subtitle: v })} />}
            </Grid>
            <Area id="message" label="Lời mời" value={c.message} onChange={(v) => up({ message: v })} />
            <Text id="closing" label="Lời cảm ơn cuối thiệp" value={c.closing} onChange={(v) => up({ closing: v })} />
            <Text id="dress" label="Trang phục gợi ý (không bắt buộc)" value={c.dressCode} onChange={(v) => up({ dressCode: v })} placeholder="VD: Tông màu pastel" />
          </Panel>

          {cat.two && (
            <Panel title="Gia đình hai bên">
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
            </Panel>
          )}

          <Panel title="Thời gian & địa điểm" right={<button className="btn btn-sm" onClick={() => up({ events: [...c.events, emptyEvent()] })} disabled={c.events.length >= 4}><Plus size={14} /> Thêm buổi</button>}>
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
          </Panel>

          <Panel title="Ảnh" hint={`${c.photos.length}/${MAX_PHOTOS} · ảnh đầu tiên làm ảnh bìa`}>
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
            <p className="hint">Bấm vào ảnh để căn vị trí và phóng to / thu nhỏ cho vừa khung. Ảnh được thu nhỏ dung lượng tự động trước khi tải lên; ảnh dọc hiển thị đẹp nhất.</p>
            {adjust !== null && c.photos[adjust] && (
              <PhotoAdjust url={c.photos[adjust]} isCover={adjust === 0} onClose={() => setAdjust(null)}
                onSave={(u) => up({ photos: c.photos.map((x, k) => (k === adjust ? u : x)) })} />
            )}
          </Panel>

          {cat.two && (
            <Panel title="Chuyện tình yêu" defaultOpen={false} right={<button className="btn btn-sm" onClick={() => up({ story: [...c.story, { date: "", title: "", text: "" }] })} disabled={c.story.length >= 8}><Plus size={14} /> Thêm mốc</button>}>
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
            </Panel>
          )}

          <Panel title={`${cat.gift} · mã VietQR`} defaultOpen={c.banks.length > 0} right={<button className="btn btn-sm" onClick={() => up({ banks: [...c.banks, { label: "", bin: "", account: "", holder: "" }], show: { ...c.show, gift: true } })} disabled={c.banks.length >= 3}><Plus size={14} /> Thêm tài khoản</button>}>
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
          </Panel>

          <Panel title="Nhạc nền" defaultOpen={false}>
            <div className="flex flex-wrap gap-2">
              {([["builtin", "Nhạc có sẵn"], ["upload", "Tải nhạc của bạn"], ["none", "Không dùng nhạc"]] as const).map(([k, l]) => (
                <button key={k} className="btn btn-sm" style={c.music.kind === k ? { borderColor: "var(--accent)", color: "var(--accent)" } : undefined} onClick={() => up({ music: { ...c.music, kind: k } })}>{l}</button>
              ))}
            </div>
            {c.music.kind === "builtin" && <Select id="music" label="Giai điệu" value={c.music.builtin} onChange={(v) => up({ music: { ...c.music, builtin: v } })} options={MUSIC_LIST} />}
            {c.music.kind === "upload" && !limits.uploadMusic && c.music.url === "" && (
              <p className="hint">Tải nhạc riêng thuộc gói Cao cấp. <Link href="/nang-cap" target={id ? undefined : "_blank"} className="underline">Nâng cấp tài khoản</Link></p>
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
          </Panel>

          <Panel title="Hiển thị các phần" defaultOpen={false}>
            <div className="grid gap-2 sm:grid-cols-2">
              {([
                ["envelope", "Phong bì mở thiệp"], ["calendar", "Lịch tháng"], ["countdown", "Đếm ngược"], ...(cat.two ? [["story", "Chuyện tình yêu"]] : []),
                ["album", "Album ảnh"], ["rsvp", "Xác nhận tham dự"], ["wishes", "Sổ lưu bút"], ["gift", cat.gift], ["backdrop", "Nền ảnh mờ trong suốt"],
              ] as [keyof SectionToggles, string][]).map(([k, l]) => <Toggle key={k} id={`show-${k}`} label={l} checked={c.show[k] ?? (k === "backdrop" && t.skin === "glass")} onChange={(v) => upShow(k, v)} />)}
            </div>
          </Panel>

          <Panel title="Đường link thiệp">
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
          </Panel>

          <div className="flex justify-end gap-2 pb-10 sm:hidden">
            <button className="btn" onClick={() => save(false)} disabled={!!saving}>Lưu nháp</button>
            <button className="btn btn-primary" onClick={() => save(true)} disabled={!!saving}>{status === "published" ? "Cập nhật" : "Phát hành"}</button>
          </div>
        </div>

        {/* PREVIEW */}
        <div className={`${tab === "form" ? "hidden lg:block" : ""}`}>
          <div className="lg:sticky lg:top-24">
            <div className="mb-3 flex items-center justify-between">
              <span className="muted text-xs font-semibold uppercase tracking-wider">Xem trước</span>
              <button className="btn btn-sm btn-ghost" onClick={() => setPreviewKey((k) => k + 1)}>Về đầu thiệp</button>
            </div>
            <div key={previewKey} className="phone-frame mx-auto h-[calc(100vh-170px)] max-h-[780px] min-h-[520px] w-full max-w-[400px]">
              <InvitationView content={c} templateId={tpl} mode="preview" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
