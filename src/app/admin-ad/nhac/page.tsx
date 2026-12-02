"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Music2, Pause, Play, Save, Trash2, Upload } from "lucide-react";
import { getApi } from "@/lib/data";
import { musicBox } from "@/lib/music";
import { randomId } from "@/lib/format";
import type { MusicTrack, SiteBgm, SiteSettings } from "@/lib/types";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useSettingsEditor } from "@/components/admin/useAdmin";
import { useToast } from "@/components/site/Toast";

const MAX_MB = 15;
const OK_TYPES = ["audio/mpeg", "audio/mp4", "audio/aac", "audio/ogg", "audio/wav", "audio/x-m4a", "audio/mp3", "audio/x-wav", "audio/webm"];

export default function Page() {
  const { s, update, save, dirty, saving } = useSettingsEditor();
  const toast = useToast();
  const [uploading, setUploading] = useState(0);
  const [playing, setPlaying] = useState("");
  const [confirm, setConfirm] = useState("");
  useEffect(() => () => musicBox().stop(), []);

  const list = s?.musicLibrary || [];
  const setList = (f: (l: MusicTrack[]) => MusicTrack[]) => update((x) => ({ ...x, musicLibrary: f(x.musicLibrary || []) }));

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    const picked = Array.from(files);
    setUploading(picked.length);
    const added: MusicTrack[] = [];
    for (const f of picked) {
      try {
        if (f.size > MAX_MB * 1e6) throw new Error(`tối đa ${MAX_MB} MB`);
        if (f.type && !OK_TYPES.includes(f.type)) throw new Error("chỉ nhận MP3, M4A, AAC, OGG, WAV");
        const ext = (f.name.split(".").pop() || "mp3").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp3";
        const url = await getApi().uploadFile(f, "music", ext);
        added.push({ id: randomId(8), name: f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 60) || "Bài nhạc", url });
      } catch (e) { toast(`${f.name}: ${(e as Error).message}`); }
      setUploading((n) => n - 1);
    }
    if (added.length) { setList((l) => [...l, ...added]); toast(`Đã tải ${added.length} bài. Bấm “Lưu thay đổi” để khách thấy.`); }
  };
  const play = (t: MusicTrack) => {
    if (playing === t.id) { musicBox().stop(); setPlaying(""); return; }
    setPlaying(musicBox().playUrl(t.url) ? t.id : "");
  };
  const move = (i: number, d: number) => setList((l) => { const a = [...l]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; });

  return (
    <>
      <AdminTitle group="Nội dung" title="Kho nhạc mẫu" desc="Tải nhạc nền lên để khách chọn trong trình soạn thiệp (mục Nhạc nền → Kho nhạc mẫu). Mọi gói, kể cả Miễn phí, đều dùng được. Chỉ tải bài bạn có quyền sử dụng (nhạc tự sáng tác, nhạc mua bản quyền hoặc nhạc miễn phí bản quyền).">
        <button className="btn btn-primary" onClick={save} disabled={!dirty || saving}>{saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Lưu thay đổi</button>
      </AdminTitle>
      {!s ? <p className="muted">Đang tải…</p> : (
        <>
          <BgmPanel s={s} update={update} />
          <h2 className="mb-3 text-lg font-semibold">Kho nhạc</h2>
          <label className="card mb-6 flex cursor-pointer flex-col items-center gap-2 border-dashed p-8 text-center">
            {uploading ? <Loader2 className="animate-spin" /> : <Upload style={{ color: "var(--accent)" }} />}
            <b>{uploading ? `Đang tải lên ${uploading} bài…` : "Chọn file nhạc để tải lên"}</b>
            <span className="muted text-sm">MP3, M4A, AAC, OGG, WAV · tối đa {MAX_MB} MB mỗi bài · chọn được nhiều bài một lúc</span>
            <input type="file" accept="audio/*" multiple className="sr-only" disabled={!!uploading} onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
          </label>
          {list.length === 0 ? (
            <div className="card flex flex-col items-center gap-2 p-10 text-center muted"><Music2 />Chưa có bài nào. Khách đang chỉ dùng 3 giai điệu hộp nhạc có sẵn.</div>
          ) : (
            <div className="card divide-y overflow-hidden" style={{ borderColor: "var(--line)" }}>
              {list.map((t, i) => (
                <div key={t.id} className="flex flex-wrap items-center gap-3 px-4 py-3" style={{ borderColor: "var(--line)" }}>
                  <button className="btn btn-sm" onClick={() => play(t)} aria-label={playing === t.id ? "Dừng" : "Nghe thử"}>{playing === t.id ? <Pause size={14} /> : <Play size={14} />}</button>
                  <input className="input !w-auto min-w-[200px] flex-1 !py-1.5" value={t.name} maxLength={60} aria-label="Tên bài"
                    onChange={(e) => setList((l) => l.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)))} />
                  <span className="inline-flex gap-1">
                    <button className="btn btn-sm btn-ghost" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Lên"><ArrowUp size={14} /></button>
                    <button className="btn btn-sm btn-ghost" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Xuống"><ArrowDown size={14} /></button>
                    {confirm === t.id ? (
                      <>
                        <button className="btn btn-sm" style={{ color: "var(--accent)" }} onClick={() => { setList((l) => l.filter((x) => x.id !== t.id)); setConfirm(""); }}>Bỏ khỏi kho</button>
                        <button className="btn btn-sm btn-ghost" onClick={() => setConfirm("")}>Huỷ</button>
                      </>
                    ) : <button className="btn btn-sm btn-ghost" onClick={() => setConfirm(t.id)} aria-label="Xoá"><Trash2 size={14} /></button>}
                  </span>
                </div>
              ))}
            </div>
          )}
          {dirty && <p className="mt-3 text-sm" style={{ color: "#a86d00" }}>Có thay đổi chưa lưu. Bấm “Lưu thay đổi” để khách thấy.</p>}
          <p className="muted mt-4 text-xs">Thiệp đang dùng một bài vẫn phát được bài đó dù bạn bỏ bài khỏi kho; chỉ là khách mới không chọn được nữa.</p>
        </>
      )}
    </>
  );
}

/** Nhạc nền phát trên website (khách bật/tắt bằng nút nổi góc dưới bên phải). */
function BgmPanel({ s, update }: { s: SiteSettings; update: (f: (x: SiteSettings) => SiteSettings) => void }) {
  const bgm = s.site.bgm;
  const lib = s.musicLibrary || [];
  const set = (patch: Partial<SiteBgm>) => update((x) => ({ ...x, site: { ...x.site, bgm: { ...x.site.bgm, ...patch } } }));
  const preview = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);
  useEffect(() => () => preview.current?.pause(), []);
  useEffect(() => { if (preview.current) preview.current.volume = bgm.volume / 100; }, [bgm.volume]);
  const listen = () => {
    if (on) { preview.current?.pause(); setOn(false); return; }
    if (!bgm.url) return;
    musicBox().stop();
    const a = preview.current && preview.current.src === bgm.url ? preview.current : new Audio(bgm.url);
    a.loop = true; a.volume = bgm.volume / 100; preview.current = a;
    a.play().then(() => setOn(true)).catch(() => setOn(false));
  };
  const pick = (id: string) => { const t = lib.find((m) => m.id === id); if (t) { preview.current?.pause(); setOn(false); set({ url: t.url, name: t.name }); } };
  const current = lib.find((m) => m.url === bgm.url);
  return (
    <section className="card mb-8 flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Nhạc nền website</h2>
          <p className="muted text-sm">Khách thấy nút nhạc tròn ở góc dưới bên phải để bật / tắt. Lựa chọn của khách được nhớ, nhạc phát liên tục khi chuyển trang.</p>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={bgm.on} onChange={(e) => set({ on: e.target.checked })} /> Bật nhạc nền</label>
      </div>
      {lib.length === 0 ? (
        <p className="rounded-lg px-3 py-2 text-sm" style={{ background: "var(--soft)" }}>Tải ít nhất một bài vào <b>Kho nhạc</b> bên dưới, rồi chọn bài ở đây.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
          <label className="label">Bài phát trên website
            <select className="input" value={current?.id || ""} onChange={(e) => pick(e.target.value)}>
              {!current && <option value="">Chọn bài…</option>}
              {lib.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <label className="label">Âm lượng: {bgm.volume}%
            <input type="range" min={5} max={100} step={5} value={bgm.volume} onChange={(e) => set({ volume: Number(e.target.value) })} className="mt-2" style={{ accentColor: "var(--accent)" }} />
            <span className="hint">Nên để 25–45% để nhạc chỉ làm nền, không lấn tiếng video hay nhạc thiệp.</span>
          </label>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-sm" onClick={listen} disabled={!bgm.url}>{on ? <><Pause size={14} /> Dừng nghe thử</> : <><Play size={14} /> Nghe thử với âm lượng này</>}</button>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={bgm.autoStart} onChange={(e) => set({ autoStart: e.target.checked })} /> Tự phát khi khách chạm / bấm lần đầu vào trang</label>
      </div>
      <p className="hint">Trình duyệt không cho phát nhạc khi khách chưa tương tác. Khi tắt “tự phát”, nhạc chỉ phát lúc khách bấm nút. Nhạc tự dừng khi khách xem thiệp có nhạc, ở trình soạn hoặc trình chiếu. Nhớ bấm <b>Lưu thay đổi</b>.</p>
    </section>
  );
}
