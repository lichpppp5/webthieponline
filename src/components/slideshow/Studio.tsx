"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CircleHelp, Copy, Download, ImagePlus, LayoutGrid, Loader2, Maximize, Music2, Pause, Play, Plus, RotateCcw, Sparkles, Trash2, Type, Volume2, VolumeX, X } from "lucide-react";
import { TPLMAP, type Scene as SceneArt } from "@/lib/catalog";
import { MUSIC_LIST } from "@/lib/catalog";
import { musicBox } from "@/lib/music";
import { Scene as SceneSvg } from "@/components/invitation/Decor";
import { useToast } from "@/components/site/Toast";
import {
  DEFAULT_INFO, KIND_LABEL, MOTION_LABEL, PHOTOS_NEEDED, THEMES, THEME_MAP, TRANSITION_LABEL,
  autoBuild, cloneScene, newScene, totalDuration, type Info, type Motion, type Scene, type SceneKind, type Transition,
} from "@/lib/slideshow/model";
import { drawFrame, locate, type Img } from "@/lib/slideshow/render";

interface Photo { url: string; img: HTMLImageElement; name: string; sample?: boolean }
type Tab = "mau" | "anh" | "chu" | "nhac" | "xuat";
type MusicPick = { kind: "builtin" | "upload" | "none"; builtin: string; url: string; name: string };

/** Ảnh mẫu: vẽ lại từ các tranh minh họa của thư viện thiệp (không dùng ảnh bên ngoài). */
const SAMPLE_ART: [SceneArt, string][] = [
  ["couple", "ky-niem"], ["arch", "xo-thom"], ["rings", "sam-panh"], ["doves", "may-biec"], ["bloom", "anh-dao"],
  ["sea", "bien-xanh"], ["sunset", "dat-nung"], ["film", "thuoc-phim"], ["garden", "vuon-xanh"], ["couple", "vang-do"],
];

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
function loadImg(url: string) {
  return new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
}

export function Studio() {
  const toast = useToast();
  const [themeId, setThemeId] = useState("starry");
  const theme = THEME_MAP[themeId];
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [sel, setSel] = useState(0);
  const [info, setInfo] = useState<Info>(DEFAULT_INFO);
  const [tab, setTab] = useState<Tab>("mau");
  const [music, setMusic] = useState<MusicPick>({ kind: "builtin", builtin: "nhe-nhang", url: "", name: "" });
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0.8);
  const [exporting, setExporting] = useState<null | { p: number }>(null);
  const [res, setRes] = useState<720 | 1080>(720);
  const [help, setHelp] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sampleRef = useRef<HTMLDivElement>(null);
  const total = totalDuration(scenes);
  const input = useMemo(() => ({ theme, scenes, photos: photos.map((p) => p.img as Img), info }), [theme, scenes, photos, info]);

  /* Ảnh mẫu lúc mở trang */
  useEffect(() => {
    let alive = true;
    (async () => {
      await new Promise((r) => setTimeout(r, 30));
      const svgs = Array.from(sampleRef.current?.querySelectorAll("svg") || []);
      const list: Photo[] = [];
      for (let k = 0; k < svgs.length; k++) {
        const svg = svgs[k].cloneNode(true) as SVGSVGElement;
        svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        svg.setAttribute("width", "900"); svg.setAttribute("height", "1200");
        const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
        try { list.push({ url, img: await loadImg(url), name: `Ảnh mẫu ${k + 1}`, sample: true }); } catch {}
      }
      if (!alive) return;
      setPhotos(list);
      setScenes(autoBuild(THEME_MAP["starry"], list.length));
    })();
    return () => { alive = false; };
  }, []);

  /* Vẽ khung hình hiện tại */
  const draw = useCallback((time: number) => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    drawFrame(ctx, c.width, c.height, input, time);
  }, [input]);
  useEffect(() => { if (!playing) draw(t); }, [draw, t, playing]);
  useEffect(() => { document.fonts?.ready.then(() => draw(t)); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* Phát / dừng */
  const startMusic = useCallback(() => {
    if (muted || music.kind === "none") return;
    if (music.kind === "builtin") musicBox().playBuiltin(music.builtin);
    else if (music.url) musicBox().playUrl(music.url, true);
  }, [music, muted]);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = performance.now() - t * 1000;
    const loop = (now: number) => {
      const time = (now - t0) / 1000;
      if (time >= total) { setPlaying(false); setT(0); musicBox().stop(); return; }
      draw(time); setT(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps
  const play = () => { if (playing) { setPlaying(false); musicBox().stop(); return; } if (t >= total - 0.05) setT(0); startMusic(); setPlaying(true); };
  useEffect(() => () => musicBox().stop(), []);
  useEffect(() => { if (playing) setSel(locate(scenes, t).i); }, [t, playing, scenes]);

  const seekScene = (i: number) => {
    setSel(i);
    const start = scenes.slice(0, i).reduce((n, s) => n + s.dur, 0);
    setT(start + Math.min(1.2, scenes[i].dur * 0.4));
  };

  /* Sửa cảnh */
  const cur = scenes[sel];
  const upScene = (patch: Partial<Scene>) => setScenes((x) => x.map((s, i) => (i === sel ? { ...s, ...patch } : s)));
  const setKind = (kind: SceneKind) => {
    const need = PHOTOS_NEEDED[kind];
    const ph = [...cur.photos];
    for (let k = ph.length; k < need; k++) ph.push(photos.length ? (Math.max(-1, ...scenes.flatMap((s) => s.photos)) + 1 + k) % photos.length : 0);
    upScene({ kind, photos: ph.slice(0, need) });
  };
  const move = (d: number) => {
    const j = sel + d; if (j < 0 || j >= scenes.length) return;
    setScenes((x) => { const a = [...x]; [a[sel], a[j]] = [a[j], a[sel]]; return a; }); setSel(j);
  };
  const remove = () => { if (scenes.length <= 1) return; setScenes((x) => x.filter((_, i) => i !== sel)); setSel(Math.max(0, sel - 1)); };
  const duplicate = () => { setScenes((x) => [...x.slice(0, sel + 1), cloneScene(x[sel]), ...x.slice(sel + 1)]); setSel(sel + 1); };
  const addScene = () => {
    const ph = photos.length ? [scenes.flatMap((s) => s.photos).length % photos.length] : [];
    setScenes((x) => [...x.slice(0, sel + 1), newScene(photos.length ? "full" : "quote", ph, theme), ...x.slice(sel + 1)]); setSel(sel + 1);
  };
  const rebuild = (th = theme, n = photos.length) => { setScenes(autoBuild(th, n)); setSel(0); setT(0.8); };
  const pickTheme = (id: string) => {
    setThemeId(id);
    const th = THEME_MAP[id];
    setScenes((x) => x.map((s) => ({ ...s, transition: th.transition })));
  };

  /* Ảnh */
  const addPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    const keep = photos.filter((p) => !p.sample);
    const added: Photo[] = [];
    for (const f of Array.from(files).slice(0, 40 - keep.length)) {
      if (!f.type.startsWith("image/")) continue;
      const url = URL.createObjectURL(f);
      try { added.push({ url, img: await loadImg(url), name: f.name }); } catch { toast(`Không đọc được ảnh ${f.name}`); }
    }
    const next = [...keep, ...added];
    photos.filter((p) => p.sample).forEach((p) => URL.revokeObjectURL(p.url));
    setPhotos(next);
    rebuild(theme, next.length);
    toast(`Đã thêm ${added.length} ảnh và dựng lại trình chiếu`);
  };
  const removePhoto = (k: number) => {
    const next = photos.filter((_, i) => i !== k);
    URL.revokeObjectURL(photos[k].url);
    setPhotos(next);
    setScenes((x) => x.map((s) => ({ ...s, photos: s.photos.filter((i) => i !== k).map((i) => (i > k ? i - 1 : i)) })).filter((s) => s.photos.length >= PHOTOS_NEEDED[s.kind] || PHOTOS_NEEDED[s.kind] === 0));
  };

  /* Nhạc */
  const pickMusicFile = (f: File | undefined) => {
    if (!f) return;
    if (music.url) URL.revokeObjectURL(music.url);
    setMusic({ kind: "upload", builtin: music.builtin, url: URL.createObjectURL(f), name: f.name });
  };

  /* Toàn màn hình */
  const fullscreen = () => { const el = stageRef.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen?.(); };

  /* Xuất video: chiếu lại toàn bộ vào một canvas ẩn và ghi bằng MediaRecorder (thời gian thật). */
  const exportVideo = async () => {
    if (typeof MediaRecorder === "undefined") return toast("Trình duyệt này chưa hỗ trợ ghi video. Hãy dùng Chrome, Edge hoặc Safari mới.");
    setPlaying(false); musicBox().stop();
    const H = res, W = Math.round((H * 16) / 9);
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d")!;
    const vstream = (c as HTMLCanvasElement & { captureStream(fps?: number): MediaStream }).captureStream(30);
    const tracks = [...vstream.getVideoTracks()];
    if (music.kind !== "none" && !muted) { const as = musicBox().recordStream(); if (as) tracks.push(...as.getAudioTracks()); }
    const types = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    const mime = types.find((x) => MediaRecorder.isTypeSupported(x)) || "";
    const rec = new MediaRecorder(new MediaStream(tracks), { mimeType: mime || undefined, videoBitsPerSecond: H >= 1080 ? 10_000_000 : 6_000_000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<void>((r) => (rec.onstop = () => r()));
    await document.fonts?.ready;
    setExporting({ p: 0 });
    drawFrame(ctx, W, H, input, 0);
    rec.start(250);
    startMusic();
    const t0 = performance.now();
    await new Promise<void>((resolve) => {
      const loop = () => {
        const time = (performance.now() - t0) / 1000;
        drawFrame(ctx, W, H, input, Math.min(time, total));
        setExporting({ p: Math.min(1, time / total) });
        if (time >= total + 0.3) return resolve();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    rec.stop(); musicBox().stop();
    await done;
    const type = rec.mimeType || mime || "video/webm";
    const blob = new Blob(chunks, { type });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `trinh-chieu-${info.names.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.${type.includes("mp4") ? "mp4" : "webm"}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    setExporting(null);
    toast(`Đã tải video (${(blob.size / 1e6).toFixed(1)} MB)`);
  };

  const RAIL: [Tab, string, typeof LayoutGrid][] = [["mau", "Mẫu", LayoutGrid], ["anh", "Ảnh", ImagePlus], ["chu", "Chữ", Type], ["nhac", "Nhạc", Music2], ["xuat", "Xuất", Download]];
  const isSample = photos.length > 0 && photos.every((p) => p.sample);

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6">
      {/* Tranh minh họa ẩn để tạo ảnh mẫu */}
      <div ref={sampleRef} aria-hidden="true" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
        {SAMPLE_ART.map(([k, tid], i) => <SceneSvg key={i} kind={k} t={TPLMAP[tid]} initials="K&A" />)}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-medium">Trình chiếu ảnh cưới</h1>
        {isSample && <span className="pill pill-maybe">Bản xem thử · {photos.length} ảnh mẫu · không lưu</span>}
        <div className="ml-auto flex flex-wrap gap-2">
          <button className="btn btn-sm" onClick={() => setHelp(true)}><CircleHelp size={15} /> Hướng dẫn</button>
          <button className="btn btn-sm" onClick={play} disabled={!scenes.length}>{playing ? <Pause size={15} /> : <Play size={15} />} {playing ? "Tạm dừng" : "Trình chiếu"}</button>
          <button className="btn btn-sm btn-primary" onClick={() => setTab("xuat")}><Download size={15} /> Tải video</button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[340px_1fr]">
        {/* Cột trái */}
        <aside className="card flex min-h-[420px] overflow-hidden lg:h-[calc(100vh-190px)]">
          <nav className="flex w-16 shrink-0 flex-col border-r py-2" style={{ borderColor: "var(--line)" }} aria-label="Công cụ">
            {RAIL.map(([k, l, Icon]) => (
              <button key={k} onClick={() => setTab(k)} className="flex flex-col items-center gap-1 py-3 text-[11px] font-medium" style={tab === k ? { color: "var(--accent)", boxShadow: "inset 3px 0 0 var(--accent)" } : { color: "var(--muted)" }} aria-pressed={tab === k}>
                <Icon size={19} />{l}
              </button>
            ))}
          </nav>
          <div className="min-w-0 flex-1 overflow-y-auto p-4">
            {tab === "mau" && (
              <>
                <h2 className="font-semibold">Mẫu trình chiếu</h2>
                <p className="muted text-xs">Mỗi mẫu là một bộ màu, khung ảnh, hiệu ứng và chuỗi bố cục cảnh.</p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {THEMES.map((th) => (
                    <button key={th.id} onClick={() => pickTheme(th.id)} className="rounded-xl border p-2 text-left transition" style={{ borderColor: themeId === th.id ? "var(--accent)" : "var(--line)", boxShadow: themeId === th.id ? "0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent)" : undefined }} aria-pressed={themeId === th.id}>
                      <div className="flex h-12 gap-1 overflow-hidden rounded-lg p-1.5" style={{ background: `linear-gradient(135deg, ${th.bg[0]}, ${th.bg[1]})` }}>
                        {[0, 1, 2].map((k) => <span key={k} className="flex-1 rounded" style={{ background: th.swatch[k], border: `1px solid ${th.accent}` }} />)}
                      </div>
                      <b className="mt-1.5 block text-[13px]">{th.name}</b>
                      <span className="muted block text-[11px] leading-tight">{th.desc}</span>
                    </button>
                  ))}
                </div>
                <button className="btn btn-sm mt-3 w-full" onClick={() => rebuild()}><RotateCcw size={14} /> Xếp lại ảnh theo mẫu đang dùng</button>
              </>
            )}
            {tab === "anh" && (
              <>
                <h2 className="font-semibold">Ảnh ({photos.length})</h2>
                <p className="muted text-xs">Chọn tối đa 40 ảnh. Ảnh chỉ nằm trong trình duyệt của bạn, không tải lên máy chủ.</p>
                <label className="btn btn-primary mt-3 w-full cursor-pointer"><ImagePlus size={16} /> {isSample ? "Thay ảnh mẫu bằng ảnh của bạn" : "Thêm ảnh"}
                  <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
                </label>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {photos.map((p, k) => (
                    <div key={p.url} className="group relative aspect-square overflow-hidden rounded-lg" style={{ background: "var(--soft)" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                      <span className="absolute left-1 top-1 rounded bg-black/55 px-1.5 text-[10px] text-white">{k + 1}</span>
                      {!p.sample && <button className="absolute right-1 top-1 rounded bg-white/90 p-0.5 text-black" onClick={() => removePhoto(k)} aria-label={`Xóa ảnh ${k + 1}`}><X size={12} /></button>}
                    </div>
                  ))}
                </div>
              </>
            )}
            {tab === "chu" && (
              <div className="flex flex-col gap-3">
                <h2 className="font-semibold">Chữ trên trình chiếu</h2>
                {([["eyebrow", "Dòng mở đầu"], ["names", "Tên hai bạn"], ["date", "Ngày"], ["place", "Địa điểm"], ["quote", "Câu trích dẫn (cảnh chữ)"], ["closing", "Lời kết"]] as [keyof Info, string][]).map(([k, l]) => (
                  <label key={k} className="label">{l}<input className="input" value={info[k]} onChange={(e) => setInfo({ ...info, [k]: e.target.value })} /></label>
                ))}
              </div>
            )}
            {tab === "nhac" && (
              <div className="flex flex-col gap-3">
                <h2 className="font-semibold">Nhạc nền</h2>
                {MUSIC_LIST.map(([id, name]) => (
                  <label key={id} className="flex items-center gap-2 text-sm"><input type="radio" name="music" checked={music.kind === "builtin" && music.builtin === id} onChange={() => setMusic({ ...music, kind: "builtin", builtin: id })} />{name}</label>
                ))}
                <label className="flex items-center gap-2 text-sm"><input type="radio" name="music" checked={music.kind === "upload"} onChange={() => setMusic({ ...music, kind: "upload" })} disabled={!music.url} />Bài của bạn {music.name && <span className="muted truncate">({music.name})</span>}</label>
                <label className="flex items-center gap-2 text-sm"><input type="radio" name="music" checked={music.kind === "none"} onChange={() => setMusic({ ...music, kind: "none" })} />Không dùng nhạc</label>
                <label className="btn btn-sm cursor-pointer"><Music2 size={14} /> Chọn file nhạc (MP3, M4A)
                  <input type="file" accept="audio/*" className="sr-only" onChange={(e) => { pickMusicFile(e.target.files?.[0]); e.target.value = ""; }} />
                </label>
                <p className="hint">Nhạc được ghi kèm khi tải video. Hãy dùng bài bạn có quyền sử dụng.</p>
              </div>
            )}
            {tab === "xuat" && (
              <div className="flex flex-col gap-3">
                <h2 className="font-semibold">Tải video</h2>
                <div className="seg self-start">
                  {([720, 1080] as const).map((r) => <button key={r} className={res === r ? "on" : ""} onClick={() => setRes(r)}>{r === 720 ? "HD 720p" : "Full HD 1080p"}</button>)}
                </div>
                <p className="muted text-sm">Video dài {fmtTime(total)}. Máy sẽ chiếu lại toàn bộ để ghi, nên cần khoảng {fmtTime(total)}. <b>Giữ nguyên tab này</b> cho đến khi xong.</p>
                <button className="btn btn-primary" onClick={exportVideo} disabled={!!exporting || !scenes.length}>{exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {exporting ? `Đang ghi ${Math.round(exporting.p * 100)}%` : "Bắt đầu tải video"}</button>
                {exporting && <div className="h-2 overflow-hidden rounded-full" style={{ background: "var(--soft)" }}><div className="h-full" style={{ width: `${exporting.p * 100}%`, background: "var(--accent)" }} /></div>}
                <p className="hint">Chrome, Edge và Safari lưu file MP4 (Chrome cũ có thể lưu WebM). Video chiếu được trên TV, máy chiếu hoặc gửi qua Zalo.</p>
                <Link href="/mau-thiep" className="btn btn-sm">Tạo thiệp mời đi kèm <ArrowRight size={14} /></Link>
              </div>
            )}
          </div>
        </aside>

        {/* Khu xem trước */}
        <section className="flex min-w-0 flex-col gap-3">
          {cur && (
            <div className="card flex flex-wrap items-center gap-2 p-2 text-sm">
              <b className="px-2">Cảnh {sel + 1}/{scenes.length}</b>
              <select className="input !w-auto !py-1.5 text-sm" value={cur.kind} onChange={(e) => setKind(e.target.value as SceneKind)} aria-label="Kiểu cảnh">
                {Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
              <span className="inline-flex items-center rounded-lg border" style={{ borderColor: "var(--line)" }}>
                <button className="px-2.5 py-1" onClick={() => upScene({ dur: Math.max(2, +(cur.dur - 0.5).toFixed(1)) })} aria-label="Giảm thời lượng">−</button>
                <span className="w-12 text-center tabular-nums">{cur.dur}s</span>
                <button className="px-2.5 py-1" onClick={() => upScene({ dur: Math.min(20, +(cur.dur + 0.5).toFixed(1)) })} aria-label="Tăng thời lượng">+</button>
              </span>
              <select className="input !w-auto !py-1.5 text-sm" value={cur.transition} onChange={(e) => upScene({ transition: e.target.value as Transition })} aria-label="Chuyển cảnh">
                {Object.entries(TRANSITION_LABEL).map(([k, l]) => <option key={k} value={k}>Chuyển cảnh: {l}</option>)}
              </select>
              <select className="input !w-auto !py-1.5 text-sm" value={cur.motion} onChange={(e) => upScene({ motion: e.target.value as Motion })} aria-label="Chuyển động ảnh">
                {Object.entries(MOTION_LABEL).map(([k, l]) => <option key={k} value={k}>Chuyển động: {l}</option>)}
              </select>
              <span className="ml-auto inline-flex gap-1">
                <button className="btn btn-sm btn-ghost" onClick={() => move(-1)} disabled={sel === 0} aria-label="Dời cảnh sang trái"><ArrowLeft size={15} /></button>
                <button className="btn btn-sm btn-ghost" onClick={() => move(1)} disabled={sel === scenes.length - 1} aria-label="Dời cảnh sang phải"><ArrowRight size={15} /></button>
                <button className="btn btn-sm btn-ghost" onClick={duplicate} aria-label="Nhân bản cảnh"><Copy size={15} /></button>
                <button className="btn btn-sm btn-ghost" onClick={remove} disabled={scenes.length <= 1} aria-label="Xóa cảnh" style={{ color: "var(--accent)" }}><Trash2 size={15} /></button>
              </span>
              <div className="flex w-full flex-wrap items-center gap-2 px-2 pb-1">
                <input className="input !py-1.5 min-w-[200px] flex-1 text-sm" value={cur.text} onChange={(e) => upScene({ text: e.target.value })} placeholder="Chữ riêng cho cảnh này (bỏ trống = dùng chữ chung)" aria-label="Chữ của cảnh" />
                {cur.photos.map((ph, k) => (
                  <select key={k} className="input !w-auto !py-1.5 text-sm" value={ph} onChange={(e) => upScene({ photos: cur.photos.map((x, j) => (j === k ? Number(e.target.value) : x)) })} aria-label={`Ảnh thứ ${k + 1} của cảnh`}>
                    {photos.map((_, i) => <option key={i} value={i}>Ảnh {i + 1}</option>)}
                  </select>
                ))}
              </div>
            </div>
          )}

          <div ref={stageRef} className="slide-stage relative overflow-hidden rounded-2xl bg-black shadow-lift">
            <canvas ref={canvasRef} width={1280} height={720} className="block aspect-video w-full" onClick={play} />
            <div className="slide-controls flex items-center gap-3 px-4 py-3">
              <button className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white" onClick={play} aria-label={playing ? "Tạm dừng" : "Phát"}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
              <input type="range" min={0} max={Math.max(0.1, total)} step={0.05} value={Math.min(t, total)} onChange={(e) => { const v = Number(e.target.value); setT(v); setSel(locate(scenes, v).i); if (playing) { setPlaying(false); musicBox().stop(); } }} className="slide-range flex-1" aria-label="Tua" />
              <span className="tabular-nums text-xs text-white/80">{fmtTime(t)} / {fmtTime(total)}</span>
              <button className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white" onClick={() => { setMuted(!muted); if (!muted) musicBox().stop(); else if (playing) startMusic(); }} aria-label={muted ? "Bật tiếng" : "Tắt tiếng"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
              <button className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white" onClick={fullscreen} aria-label="Toàn màn hình"><Maximize size={16} /></button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <b>Các cảnh</b><span className="muted">({scenes.length}) · kéo thả để đổi thứ tự</span>
            <button className="btn btn-sm btn-ghost ml-auto" onClick={() => rebuild()}><Sparkles size={14} /> Xếp tự động lại</button>
            <button className="btn btn-sm btn-primary" onClick={addScene}><Plus size={14} /> Thêm cảnh</button>
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-2">
            {scenes.map((s, i) => (
              <SceneThumb key={s.id} i={i} s={s} input={input} on={i === sel} onClick={() => seekScene(i)}
                onDrop={(from) => { if (from === i) return; setScenes((x) => { const a = [...x]; const [m] = a.splice(from, 1); a.splice(i, 0, m); return a; }); setSel(i); }} />
            ))}
          </div>
        </section>
      </div>

      {help && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-label="Hướng dẫn" onClick={() => setHelp(false)}>
          <div className="card max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-2xl font-bold">Làm trình chiếu trong 3 bước</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
              <li><b>Ảnh:</b> bấm “Thay ảnh mẫu bằng ảnh của bạn”, chọn 10–40 ảnh. Cảnh được dựng tự động theo mẫu đang chọn.</li>
              <li><b>Mẫu, chữ, nhạc:</b> đổi mẫu ở tab Mẫu, sửa tên và ngày ở tab Chữ, chọn nhạc ở tab Nhạc. Bấm một cảnh bên dưới để đổi kiểu cảnh, thời lượng, chuyển cảnh, ảnh.</li>
              <li><b>Xuất:</b> tab Xuất → “Bắt đầu tải video”. Giữ tab mở đến khi máy tải file về.</li>
            </ol>
            <button className="btn btn-primary mt-5 w-full" onClick={() => setHelp(false)}>Đã hiểu</button>
          </div>
        </div>
      )}
    </div>
  );
}

function SceneThumb({ i, s, input, on, onClick, onDrop }: { i: number; s: Scene; input: Parameters<typeof drawFrame>[3]; on: boolean; onClick: () => void; onDrop: (from: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; const ctx = c?.getContext("2d"); if (!c || !ctx) return;
    const id = requestAnimationFrame(() => drawFrame(ctx, c.width, c.height, { ...input, scenes: [s] }, Math.min(s.dur * 0.7, 2.6)));
    return () => cancelAnimationFrame(id);
  }, [s, input]);
  return (
    <button draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", String(i))} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onDrop(Number(e.dataTransfer.getData("text/plain"))); }}
      onClick={onClick} className="shrink-0 overflow-hidden rounded-lg border-2 text-left" style={{ borderColor: on ? "var(--accent)" : "transparent", width: 150 }} aria-label={`Cảnh ${i + 1}: ${KIND_LABEL[s.kind]}`} aria-pressed={on}>
      <canvas ref={ref} width={320} height={180} className="block aspect-video w-full bg-black" />
      <div className="flex justify-between gap-1 px-1.5 py-1 text-[11px]" style={{ background: on ? "var(--accent)" : "var(--card)", color: on ? "var(--accent-ink)" : "var(--fg)" }}>
        <span className="truncate">{i + 1}. {KIND_LABEL[s.kind]}</span><span className="opacity-80">{s.dur}s</span>
      </div>
    </button>
  );
}
