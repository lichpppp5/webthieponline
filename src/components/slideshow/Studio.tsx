"use client";
import { useSettings } from "@/lib/useSettings";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CircleHelp, Copy, Download, ImagePlus, Keyboard, LayoutGrid, Loader2, Maximize, Music2, Pause, Play, Plus, RotateCcw, SkipBack, SkipForward, Sparkles, Square, Trash2, Type, Volume2, VolumeX, X } from "lucide-react";
import { BUILTIN_PHOTOS, MUSIC_LIST } from "@/lib/catalog";
import { photoSrc } from "@/lib/photo";
import { musicBox, renderMusic } from "@/lib/music";
import { useToast } from "@/components/site/Toast";
import {
  DEFAULT_INFO, KIND_LABEL, MOTION_LABEL, PHOTOS_NEEDED, THEMES, THEME_MAP, TRANSITION_LABEL,
  autoBuild, cloneScene, newScene, totalDuration, type Info, type Motion, type Scene, type SceneKind, type Theme, type Transition,
} from "@/lib/slideshow/model";
import { drawFrame, locate, prepareImage, type Img } from "@/lib/slideshow/render";
import { fastExport, fastExportAvailable } from "@/lib/slideshow/encode";

interface Photo { url: string; img: Img; name: string; sample?: boolean }
type Tab = "mau" | "anh" | "chu" | "nhac" | "xuat";
type MusicPick = { kind: "builtin" | "upload" | "none"; builtin: string; url: string; name: string };

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
function loadImg(url: string) {
  return new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.decoding = "async"; i.onload = () => res(i); i.onerror = rej; i.src = url; });
}
const startOf = (scenes: Scene[], i: number) => scenes.slice(0, i).reduce((n, s) => n + s.dur, 0);

export function Studio() {
  const toast = useToast();
  const settings = useSettings();
  const isLib = (u: string) => settings.musicLibrary.some((m) => m.url === u);
  const [themeId, setThemeId] = useState("candle");
  const theme = THEME_MAP[themeId];
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [sel, setSel] = useState(0);
  const [info, setInfo] = useState<Info>(DEFAULT_INFO);
  const [tab, setTab] = useState<Tab>("mau");
  const [music, setMusic] = useState<MusicPick>({ kind: "builtin", builtin: "nhe-nhang", url: "", name: "" });
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(1.2);
  const [exporting, setExporting] = useState<null | { p: number; fast?: boolean; stage?: string }>(null);
  const [canFast, setCanFast] = useState(false);
  useEffect(() => setCanFast(fastExportAvailable()), []);
  const [res, setRes] = useState<720 | 1080>(1080);
  const [help, setHelp] = useState(false);
  const [loading, setLoading] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef(t);
  const cancelRef = useRef(false);
  const total = totalDuration(scenes);
  const input = useMemo(() => ({ theme, scenes, photos: photos.map((p) => p.img), info }), [theme, scenes, photos, info]);

  /* Ảnh mẫu lúc mở trang: ảnh cưới thật trong thư viện (đã thu nhỏ để chiếu mượt). */
  useEffect(() => {
    let alive = true;
    (async () => {
      const urls = (BUILTIN_PHOTOS.cuoi || []).slice(0, 10).map(photoSrc);
      const list = await Promise.all(urls.map(async (u, k) => {
        try { return { url: u, img: await prepareImage(await loadImg(u), 1600), name: `Ảnh mẫu ${k + 1}`, sample: true } as Photo; } catch { return null; }
      }));
      if (!alive) return;
      const ok = list.filter(Boolean) as Photo[];
      setPhotos(ok);
      setScenes(autoBuild(THEME_MAP["candle"], ok.length));
      setLoading(false);
    })();
    return () => { alive = false; };
  }, []);

  /* Vẽ một khung hình + cập nhật thanh tua, đồng hồ, vạch đang phát (trực tiếp, không qua React) */
  const paint = useCallback((time: number) => {
    const c = canvasRef.current; const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    drawFrame(ctx, c.width, c.height, input, time);
    if (rangeRef.current) rangeRef.current.value = String(time);
    if (clockRef.current) clockRef.current.textContent = `${fmtTime(time)} / ${fmtTime(total)}`;
    if (headRef.current) headRef.current.style.left = `${(time / Math.max(0.1, total)) * 100}%`;
  }, [input, total]);
  useEffect(() => { if (!playing) { timeRef.current = t; paint(t); } }, [paint, t, playing]);
  useEffect(() => { document.fonts?.ready.then(() => paint(timeRef.current)); }, [paint]);

  /* Phát / dừng: vòng lặp chỉ vẽ canvas; React chỉ cập nhật khi đổi cảnh. */
  const startMusic = useCallback(() => {
    if (muted || music.kind === "none") return;
    if (music.kind === "builtin") musicBox().playBuiltin(music.builtin);
    else if (music.url) musicBox().playUrl(music.url, true);
  }, [music, muted]);
  const selRef = useRef(sel);
  selRef.current = sel;
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const t0 = performance.now() - timeRef.current * 1000;
    const loop = (now: number) => {
      const time = (now - t0) / 1000;
      if (time >= total) { timeRef.current = 0; setPlaying(false); setT(0); musicBox().stop(); return; }
      timeRef.current = time;
      paint(time);
      const i = locate(scenes, time).i;
      if (i !== selRef.current) setSel(i);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, paint, scenes, total]);
  const pause = () => { setPlaying(false); setT(timeRef.current); musicBox().stop(); };
  const play = () => {
    if (playing) return pause();
    if (timeRef.current >= total - 0.05) timeRef.current = 0;
    startMusic(); setPlaying(true);
  };
  const seek = (time: number) => {
    const v = Math.max(0, Math.min(total, time));
    timeRef.current = v; setT(v); setSel(locate(scenes, v).i);
    if (playing) { setPlaying(false); musicBox().stop(); }
  };
  useEffect(() => () => musicBox().stop(), []);

  const seekScene = (i: number) => { setSel(i); seek(startOf(scenes, i) + Math.min(1.4, scenes[i].dur * 0.45)); };

  /* Phím tắt: Space phát/dừng, ←/→ cảnh trước/sau, F toàn màn hình, M tắt tiếng */
  const fullscreen = () => { const el = stageRef.current; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen?.(); };
  const toggleMute = () => { setMuted((m) => { if (!m) musicBox().stop(); return !m; }); };
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || exporting) return;
      if (e.code === "Space") { e.preventDefault(); play(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); seekScene(Math.min(scenes.length - 1, locate(scenes, timeRef.current).i + 1)); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); seekScene(Math.max(0, locate(scenes, timeRef.current).i - 1)); }
      else if (e.key === "f" || e.key === "F") fullscreen();
      else if (e.key === "m" || e.key === "M") toggleMute();
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });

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
  const rebuild = (th = theme, n = photos.length) => { setScenes(autoBuild(th, n)); setSel(0); seek(1.2); };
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
    setLoading(true);
    for (const f of Array.from(files).slice(0, 40 - keep.length)) {
      if (!f.type.startsWith("image/")) continue;
      const url = URL.createObjectURL(f);
      try { added.push({ url, img: await prepareImage(await loadImg(url)), name: f.name }); } catch { toast(`Không đọc được ảnh ${f.name}`); }
    }
    setLoading(false);
    const next = [...keep, ...added];
    setPhotos(next);
    rebuild(theme, next.length);
    toast(`Đã thêm ${added.length} ảnh và dựng lại trình chiếu`);
  };
  const removePhoto = (k: number) => {
    const next = photos.filter((_, i) => i !== k);
    if (!photos[k].sample) URL.revokeObjectURL(photos[k].url);
    setPhotos(next);
    setScenes((x) => x.map((s) => ({ ...s, photos: s.photos.filter((i) => i !== k).map((i) => (i > k ? i - 1 : i)) })).filter((s) => s.photos.length >= PHOTOS_NEEDED[s.kind] || PHOTOS_NEEDED[s.kind] === 0));
  };

  /* Nhạc */
  const pickMusicFile = (f: File | undefined) => {
    if (!f) return;
    if (music.url) URL.revokeObjectURL(music.url);
    setMusic({ kind: "upload", builtin: music.builtin, url: URL.createObjectURL(f), name: f.name });
  };

  /* Xuất video: chiếu lại toàn bộ vào canvas ẩn, ghi bằng MediaRecorder (thời gian thật).
     Giữ màn hình sáng (Wake Lock), cập nhật tiến độ 4 lần/giây để không làm chậm việc ghi, có nút huỷ. */
  const fileName = (ext: string) => `trinh-chieu-${info.names.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.${ext}`;
  const saveBlob = (blob: Blob, ext: string) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = fileName(ext); a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  };

  /** Xuất nhanh (WebCodecs): vẽ & mã hoá từng khung, không chờ phát theo thời gian thật. Lỗi thì quay về cách ghi thường. */
  const exportVideo = async () => {
    if (!canFast) return exportRealtime();
    pause();
    cancelRef.current = false;
    const t0 = performance.now();
    try {
      await document.fonts?.ready;
      setExporting({ p: 0, fast: true, stage: "Đang dựng nhạc…" });
      const audio = muted || music.kind === "none" ? null
        : await renderMusic(music.kind === "builtin" ? { kind: "builtin", id: music.builtin } : { kind: "url", url: music.url }, total).catch(() => null);
      setExporting({ p: 0, fast: true, stage: "Đang xuất video…" });
      let lastUi = 0;
      const blob = await fastExport({
        input, duration: total, height: res, audio,
        onProgress: (q) => { const now = performance.now(); if (now - lastUi > 120 || q === 1) { lastUi = now; setExporting({ p: q, fast: true, stage: "Đang xuất video…" }); } },
        isCancelled: () => cancelRef.current,
      });
      setExporting(null);
      if (!blob) return toast("Đã huỷ tải video");
      saveBlob(blob, "mp4");
      const secs = (performance.now() - t0) / 1000;
      toast(`Đã tải video MP4 (${(blob.size / 1e6).toFixed(1)} MB) trong ${secs.toFixed(0)} giây, nhanh gấp ${(total / Math.max(0.1, secs)).toFixed(1)} lần thời gian thật`);
    } catch (e) {
      setExporting(null);
      toast(`Xuất nhanh chưa được (${(e as Error).message}), chuyển sang cách ghi thường…`);
      await exportRealtime();
    }
  };

  /* Cách ghi thường (dự phòng cho trình duyệt chưa có WebCodecs). */
  const exportRealtime = async () => {
    if (typeof MediaRecorder === "undefined") return toast("Trình duyệt này chưa hỗ trợ ghi video. Hãy dùng Chrome, Edge hoặc Safari mới.");
    pause();
    cancelRef.current = false;
    const H = res, W = Math.round((H * 16) / 9);
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d", { alpha: false })!;
    const vstream = (c as HTMLCanvasElement & { captureStream(fps?: number): MediaStream }).captureStream(30);
    const tracks = [...vstream.getVideoTracks()];
    if (music.kind !== "none" && !muted) { const as = musicBox().recordStream(); if (as) tracks.push(...as.getAudioTracks()); }
    const types = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
    const mime = types.find((x) => MediaRecorder.isTypeSupported(x)) || "";
    const rec = new MediaRecorder(new MediaStream(tracks), { mimeType: mime || undefined, videoBitsPerSecond: H >= 1080 ? 12_000_000 : 6_000_000, audioBitsPerSecond: 192_000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<void>((r) => (rec.onstop = () => r()));
    let lock: { release(): Promise<void> } | null = null;
    try { lock = await (navigator as Navigator & { wakeLock?: { request(t: "screen"): Promise<{ release(): Promise<void> }> } }).wakeLock?.request("screen") || null; } catch {}
    const onHide = () => { if (document.hidden) toast("Hãy giữ tab này mở cho đến khi tải xong video."); };
    document.addEventListener("visibilitychange", onHide);
    await document.fonts?.ready;
    setExporting({ p: 0 });
    drawFrame(ctx, W, H, input, 0);
    rec.start(500);
    startMusic();
    const t0 = performance.now();
    let lastUi = 0;
    await new Promise<void>((resolve) => {
      const loop = (now: number) => {
        const time = (now - t0) / 1000;
        if (cancelRef.current) return resolve();
        drawFrame(ctx, W, H, input, Math.min(time, total));
        if (now - lastUi > 250) { lastUi = now; setExporting({ p: Math.min(1, time / total) }); }
        if (time >= total + 0.4) return resolve();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    rec.stop(); musicBox().stop();
    await done;
    document.removeEventListener("visibilitychange", onHide);
    lock?.release().catch(() => {});
    setExporting(null);
    if (cancelRef.current) return toast("Đã huỷ tải video");
    const type = rec.mimeType || mime || "video/webm";
    const blob = new Blob(chunks, { type });
    saveBlob(blob, type.includes("mp4") ? "mp4" : "webm");
    toast(`Đã tải video (${(blob.size / 1e6).toFixed(1)} MB)`);
  };

  const RAIL: [Tab, string, typeof LayoutGrid][] = [["mau", "Mẫu", LayoutGrid], ["anh", "Ảnh", ImagePlus], ["chu", "Chữ", Type], ["nhac", "Nhạc", Music2], ["xuat", "Xuất", Download]];
  const isSample = photos.length > 0 && photos.every((p) => p.sample);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display text-3xl font-medium">Trình chiếu ảnh cưới</h1>
          <p className="muted text-sm">Làm video slideshow từ ảnh của bạn, chiếu ở tiệc hoặc gửi qua Zalo. Ảnh chỉ xử lý trong trình duyệt.</p>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <button className="btn btn-sm" onClick={() => setHelp(true)}><CircleHelp size={15} /> Hướng dẫn</button>
          <button className="btn btn-sm btn-primary" onClick={() => setTab("xuat")}><Download size={15} /> Tải video</button>
        </div>
      </div>

      <div className="ss-layout mt-5">
        {/* Khu xem trước (lên đầu trên điện thoại) */}
        <section className="ss-main flex min-w-0 flex-col gap-3">
          <div ref={stageRef} className="slide-stage relative overflow-hidden rounded-2xl bg-black shadow-lift">
            <canvas ref={canvasRef} width={1280} height={720} className="block aspect-video w-full" onClick={play} />
            {!playing && !loading && (
              <button className="ss-bigplay" onClick={play} aria-label="Phát trình chiếu"><Play size={30} fill="currentColor" /></button>
            )}
            {loading && <div className="absolute inset-0 grid place-items-center bg-black/40 text-white"><Loader2 className="animate-spin" /></div>}
            <div className="slide-controls flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4">
              <button className="ss-ctl" onClick={() => seekScene(Math.max(0, sel - 1))} aria-label="Cảnh trước"><SkipBack size={15} /></button>
              <button className="ss-ctl" onClick={play} aria-label={playing ? "Tạm dừng" : "Phát"}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
              <button className="ss-ctl" onClick={() => seekScene(Math.min(scenes.length - 1, sel + 1))} aria-label="Cảnh sau"><SkipForward size={15} /></button>
              <input ref={rangeRef} type="range" min={0} max={Math.max(0.1, total)} step={0.02} defaultValue={t} onChange={(e) => seek(Number(e.target.value))} className="slide-range flex-1" aria-label="Tua" />
              <span ref={clockRef} className="hidden tabular-nums text-xs text-white/85 sm:inline">{fmtTime(t)} / {fmtTime(total)}</span>
              <button className="ss-ctl" onClick={toggleMute} aria-label={muted ? "Bật tiếng" : "Tắt tiếng"}>{muted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
              <button className="ss-ctl" onClick={fullscreen} aria-label="Toàn màn hình"><Maximize size={16} /></button>
            </div>
          </div>

          {/* Dòng thời gian: độ rộng theo thời lượng cảnh, có vạch đang phát */}
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <b>Dòng thời gian</b><span className="muted">{scenes.length} cảnh · {fmtTime(total)} · kéo thả để đổi thứ tự</span>
            <button className="btn btn-sm btn-ghost ml-auto" onClick={() => rebuild()}><Sparkles size={14} /> Xếp tự động</button>
            <button className="btn btn-sm btn-primary" onClick={addScene}><Plus size={14} /> Thêm cảnh</button>
          </div>
          <div className="ss-track">
            <div className="ss-clips">
              {scenes.map((s, i) => (
                <SceneThumb key={s.id} i={i} s={s} input={input} on={i === sel} total={total} onClick={() => seekScene(i)}
                  onDrop={(from) => { if (from === i) return; setScenes((x) => { const a = [...x]; const [m] = a.splice(from, 1); a.splice(i, 0, m); return a; }); setSel(i); }} />
              ))}
              <div ref={headRef} className="ss-head" aria-hidden="true" />
            </div>
          </div>

          {/* Thuộc tính cảnh đang chọn */}
          {cur && (
            <div className="card ss-inspector">
              <div className="flex flex-wrap items-center gap-2">
                <b>Cảnh {sel + 1}/{scenes.length}</b>
                <span className="muted text-sm">· bắt đầu {fmtTime(startOf(scenes, sel))}</span>
                <span className="ml-auto inline-flex gap-1">
                  <button className="btn btn-sm btn-ghost" onClick={() => move(-1)} disabled={sel === 0} aria-label="Dời cảnh sang trái"><ArrowLeft size={15} /></button>
                  <button className="btn btn-sm btn-ghost" onClick={() => move(1)} disabled={sel === scenes.length - 1} aria-label="Dời cảnh sang phải"><ArrowRight size={15} /></button>
                  <button className="btn btn-sm btn-ghost" onClick={duplicate} aria-label="Nhân bản cảnh"><Copy size={15} /></button>
                  <button className="btn btn-sm btn-ghost" onClick={remove} disabled={scenes.length <= 1} aria-label="Xóa cảnh" style={{ color: "var(--accent)" }}><Trash2 size={15} /></button>
                </span>
              </div>
              <div className="ss-props">
                <label className="label">Kiểu cảnh
                  <select className="input" value={cur.kind} onChange={(e) => setKind(e.target.value as SceneKind)}>{Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                </label>
                <label className="label">Thời lượng
                  <span className="ss-step">
                    <button type="button" onClick={() => upScene({ dur: Math.max(2, +(cur.dur - 0.5).toFixed(1)) })} aria-label="Giảm thời lượng">−</button>
                    <span className="tabular-nums">{cur.dur}s</span>
                    <button type="button" onClick={() => upScene({ dur: Math.min(20, +(cur.dur + 0.5).toFixed(1)) })} aria-label="Tăng thời lượng">+</button>
                  </span>
                </label>
                <label className="label">Chuyển cảnh vào
                  <select className="input" value={cur.transition} onChange={(e) => upScene({ transition: e.target.value as Transition })}>{Object.entries(TRANSITION_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                </label>
                <label className="label">Chuyển động ảnh
                  <select className="input" value={cur.motion} onChange={(e) => upScene({ motion: e.target.value as Motion })}>{Object.entries(MOTION_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                </label>
              </div>
              <label className="label">Chữ riêng cho cảnh
                <input className="input" value={cur.text} onChange={(e) => upScene({ text: e.target.value })} placeholder="Bỏ trống = dùng chữ chung (tên, ngày…)" />
              </label>
              {cur.photos.length > 0 && (
                <div>
                  <span className="label mb-1.5 block">Ảnh trong cảnh (bấm để đổi)</span>
                  <div className="flex flex-wrap gap-3">
                    {cur.photos.map((ph, k) => (
                      <div key={k} className="flex flex-col gap-1">
                        <div className="ss-photo-pick">
                          {photos.map((p, i) => (
                            <button key={i} className={i === ph ? "on" : ""} onClick={() => upScene({ photos: cur.photos.map((x, j) => (j === k ? i : x)) })} aria-label={`Dùng ảnh ${i + 1}`}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={p.url} alt="" loading="lazy" />
                            </button>
                          ))}
                        </div>
                        <small className="muted">Vị trí {k + 1}</small>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Bảng công cụ */}
        <aside className="card ss-side">
          <nav className="ss-rail" aria-label="Công cụ">
            {RAIL.map(([k, l, Icon]) => (
              <button key={k} onClick={() => setTab(k)} className={tab === k ? "on" : ""} aria-pressed={tab === k}><Icon size={19} />{l}</button>
            ))}
          </nav>
          <div className="min-w-0 flex-1 overflow-y-auto p-4">
            {tab === "mau" && (
              <>
                <h2 className="font-semibold">Mẫu trình chiếu</h2>
                <p className="muted text-xs">Mỗi mẫu là một bộ màu, khung ảnh, hiệu ứng và chuỗi bố cục cảnh.</p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {THEMES.map((th) => <ThemeCard key={th.id} th={th} on={themeId === th.id} photo={photos[2]?.img || photos[0]?.img || null} info={info} onClick={() => pickTheme(th.id)} />)}
                </div>
                <button className="btn btn-sm mt-3 w-full" onClick={() => rebuild()}><RotateCcw size={14} /> Xếp lại ảnh theo mẫu đang dùng</button>
              </>
            )}
            {tab === "anh" && (
              <>
                <h2 className="font-semibold">Ảnh ({photos.length})</h2>
                <p className="muted text-xs">Chọn tối đa 40 ảnh. Ảnh chỉ nằm trong trình duyệt của bạn, không tải lên máy chủ.</p>
                <label className="btn btn-primary mt-3 w-full cursor-pointer">{loading ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />} {isSample ? "Thay ảnh mẫu bằng ảnh của bạn" : "Thêm ảnh"}
                  <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
                </label>
                {isSample && <p className="hint mt-2">Đang dùng {photos.length} ảnh mẫu để xem thử.</p>}
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {photos.map((p, k) => (
                    <div key={p.url + k} className="group relative aspect-square overflow-hidden rounded-lg" style={{ background: "var(--soft)" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.url} alt={p.name} className="h-full w-full object-cover" loading="lazy" />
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
              <div className="flex flex-col gap-2">
                <h2 className="font-semibold">Nhạc nền</h2>
                {MUSIC_LIST.map(([id, name]) => (
                  <label key={id} className={`ss-opt${music.kind === "builtin" && music.builtin === id ? " on" : ""}`}><input type="radio" name="music" checked={music.kind === "builtin" && music.builtin === id} onChange={() => setMusic({ ...music, kind: "builtin", builtin: id })} />{name}</label>
                ))}
                {settings.musicLibrary.map((m) => (
                  <label key={m.id} className={`ss-opt${music.kind === "upload" && music.url === m.url ? " on" : ""}`}><input type="radio" name="music" checked={music.kind === "upload" && music.url === m.url} onChange={() => setMusic({ kind: "upload", builtin: music.builtin, url: m.url, name: m.name })} />{m.name}</label>
                ))}
                <label className={`ss-opt${music.kind === "upload" && !isLib(music.url) ? " on" : ""}`}><input type="radio" name="music" checked={music.kind === "upload" && !isLib(music.url)} onChange={() => setMusic({ ...music, kind: "upload" })} disabled={!music.url} />Bài của bạn {music.name && <span className="muted truncate">({music.name})</span>}</label>
                <label className={`ss-opt${music.kind === "none" ? " on" : ""}`}><input type="radio" name="music" checked={music.kind === "none"} onChange={() => setMusic({ ...music, kind: "none" })} />Không dùng nhạc</label>
                <label className="btn btn-sm mt-1 cursor-pointer"><Music2 size={14} /> Chọn file nhạc (MP3, M4A)
                  <input type="file" accept="audio/*" className="sr-only" onChange={(e) => { pickMusicFile(e.target.files?.[0]); e.target.value = ""; }} />
                </label>
                <p className="hint">Nhạc được ghi kèm khi tải video. Hãy dùng bài bạn có quyền sử dụng.</p>
              </div>
            )}
            {tab === "xuat" && (
              <div className="flex flex-col gap-3">
                <h2 className="font-semibold">Tải video</h2>
                <div className="seg self-start">
                  {([720, 1080] as const).map((r) => <button key={r} className={res === r ? "on" : ""} onClick={() => setRes(r)} disabled={!!exporting}>{r === 720 ? "HD 720p" : "Full HD 1080p"}</button>)}
                </div>
                {canFast ? (
                  <p className="muted text-sm">Video dài <b>{fmtTime(total)}</b>, MP4 30 khung hình/giây. <b>Xuất nhanh:</b> máy mã hoá trực tiếp từng khung nên thường nhanh hơn thời gian thật nhiều lần, không phát tiếng ra loa và vẫn chạy khi bạn chuyển tab.</p>
                ) : (
                  <p className="muted text-sm">Video dài <b>{fmtTime(total)}</b>, 30 khung hình/giây. Trình duyệt này ghi theo thời gian thật nên mất khoảng {fmtTime(total)}. <b>Giữ nguyên tab này</b> cho đến khi xong. Dùng Chrome hoặc Edge mới để xuất nhanh hơn.</p>
                )}
                {exporting ? (
                  <>
                    <div className="ss-prog"><i style={{ width: `${exporting.p * 100}%` }} /></div>
                    <div className="flex items-center justify-between text-sm"><span><Loader2 size={14} className="mr-1 inline animate-spin" /> {exporting.stage || "Đang ghi"} {Math.round(exporting.p * 100)}%</span><button className="btn btn-sm btn-ghost" onClick={() => { cancelRef.current = true; }}><Square size={13} /> Huỷ</button></div>
                  </>
                ) : (
                  <button className="btn btn-primary" onClick={exportVideo} disabled={!scenes.length}><Download size={16} /> Bắt đầu tải video</button>
                )}
                <p className="hint">Chrome, Edge và Safari lưu file MP4 (Chrome cũ có thể lưu WebM). Video chiếu được trên TV, máy chiếu hoặc gửi qua Zalo.</p>
                <Link href="/mau-thiep" className="btn btn-sm">Tạo thiệp mời đi kèm <ArrowRight size={14} /></Link>
              </div>
            )}
          </div>
        </aside>
      </div>

      {help && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" role="dialog" aria-label="Hướng dẫn" onClick={() => setHelp(false)}>
          <div className="card max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-2xl font-bold">Làm trình chiếu trong 3 bước</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
              <li><b>Ảnh:</b> tab Ảnh → “Thay ảnh mẫu bằng ảnh của bạn”, chọn 10–40 ảnh. Cảnh được dựng tự động theo mẫu đang chọn.</li>
              <li><b>Mẫu, chữ, nhạc:</b> đổi mẫu ở tab Mẫu, sửa tên và ngày ở tab Chữ, chọn nhạc ở tab Nhạc. Bấm một cảnh trên dòng thời gian để đổi kiểu cảnh, thời lượng, chuyển cảnh, ảnh.</li>
              <li><b>Xuất:</b> tab Xuất → “Bắt đầu tải video”. Giữ tab mở đến khi máy tải file về.</li>
            </ol>
            <p className="mt-4 flex items-center gap-2 text-sm font-semibold"><Keyboard size={16} /> Phím tắt</p>
            <p className="muted text-sm">Space: phát / dừng · ← →: cảnh trước / sau · F: toàn màn hình · M: tắt tiếng</p>
            <button className="btn btn-primary mt-5 w-full" onClick={() => setHelp(false)}>Đã hiểu</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Thẻ chọn mẫu: ảnh xem trước vẽ thật bằng trình chiếu (cảnh ảnh đơn có khung + tên). */
function ThemeCard({ th, on, photo, info, onClick }: { th: Theme; on: boolean; photo: Img | null; info: Info; onClick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; const ctx = c?.getContext("2d"); if (!c || !ctx) return;
    const kind: SceneKind = th.flow.includes("single") ? "single" : "full";
    const scene: Scene = { id: `prev-${th.id}`, kind, photos: [0], text: "", dur: 5, transition: "cut", motion: "still" };
    const id = requestAnimationFrame(() => drawFrame(ctx, c.width, c.height, { theme: th, scenes: [scene], photos: [photo], info }, 3));
    return () => cancelAnimationFrame(id);
  }, [th, photo, info]);
  return (
    <button onClick={onClick} className={`ss-theme${on ? " on" : ""}`} aria-pressed={on}>
      <canvas ref={ref} width={384} height={216} className="block aspect-video w-full rounded-lg bg-black" />
      <b className="mt-1.5 block text-[13px]">{th.name}</b>
      <span className="muted block text-[11px] leading-tight">{th.desc}</span>
    </button>
  );
}

function SceneThumb({ i, s, input, on, total, onClick, onDrop }: { i: number; s: Scene; input: Parameters<typeof drawFrame>[3]; on: boolean; total: number; onClick: () => void; onDrop: (from: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; const ctx = c?.getContext("2d"); if (!c || !ctx) return;
    const id = requestAnimationFrame(() => drawFrame(ctx, c.width, c.height, { ...input, scenes: [s] }, Math.min(s.dur * 0.7, 2.6)));
    return () => cancelAnimationFrame(id);
  }, [s, input]);
  return (
    <button draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", String(i))} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onDrop(Number(e.dataTransfer.getData("text/plain"))); }}
      onClick={onClick} className={`ss-clip${on ? " on" : ""}`} style={{ flexGrow: s.dur, minWidth: Math.max(96, (s.dur / Math.max(1, total)) * 1400) }} aria-label={`Cảnh ${i + 1}: ${KIND_LABEL[s.kind]}, ${s.dur} giây`} aria-pressed={on}>
      <canvas ref={ref} width={320} height={180} className="block aspect-video w-full bg-black" />
      <span className="ss-clip-cap"><span className="truncate">{i + 1}. {KIND_LABEL[s.kind]}</span><span>{s.dur}s</span></span>
    </button>
  );
}
