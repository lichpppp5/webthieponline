// Xuất video nhanh hơn thời gian thật bằng WebCodecs (VideoEncoder / AudioEncoder) + mp4-muxer.
// Mỗi khung hình được vẽ rồi mã hoá ngay, không phải chờ phát theo thời gian thật; nhạc được dựng sẵn bằng OfflineAudioContext.
import { ArrayBufferTarget, Muxer } from "mp4-muxer";
import { drawFrame, type RenderInput } from "./render";

const FPS = 30;
/** H.264: High → Main → Baseline (level 4.0 đủ cho 1080p30). */
const VIDEO_CODECS = ["avc1.640028", "avc1.4d0028", "avc1.42e028", "avc1.42001f"];

export function fastExportAvailable() {
  return typeof window !== "undefined" && "VideoEncoder" in window && "VideoFrame" in window;
}

async function pickVideo(width: number, height: number, bitrate: number): Promise<VideoEncoderConfig | null> {
  for (const codec of VIDEO_CODECS) {
    const cfg: VideoEncoderConfig = { codec, width, height, bitrate, bitrateMode: "variable", framerate: FPS, latencyMode: "quality", avc: { format: "avc" } };
    try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) return cfg; } catch {}
  }
  return null;
}
async function pickAudio(sampleRate: number): Promise<{ cfg: AudioEncoderConfig; muxCodec: "aac" | "opus" } | null> {
  if (!("AudioEncoder" in window)) return null;
  const tries: [AudioEncoderConfig, "aac" | "opus"][] = [
    [{ codec: "mp4a.40.2", sampleRate, numberOfChannels: 2, bitrate: 192_000 }, "aac"],
    [{ codec: "opus", sampleRate, numberOfChannels: 2, bitrate: 160_000 }, "opus"],
  ];
  for (const [cfg, muxCodec] of tries) {
    try { if ((await AudioEncoder.isConfigSupported(cfg)).supported) return { cfg, muxCodec }; } catch {}
  }
  return null;
}

/** Nhường lượt cho giao diện (không dùng setTimeout vì bị hãm khi tab ẩn). */
const channel = typeof MessageChannel !== "undefined" ? new MessageChannel() : null;
function yieldUi() {
  return new Promise<void>((r) => {
    if (!channel) return setTimeout(r, 0);
    channel.port1.onmessage = () => r();
    channel.port2.postMessage(0);
  });
}

export interface FastExportOptions {
  input: RenderInput;
  duration: number;
  height: 720 | 1080;
  audio: AudioBuffer | null;
  onProgress: (p: number) => void;
  isCancelled: () => boolean;
}

/** Trả về file MP4, hoặc null nếu bị huỷ. Ném lỗi nếu máy không hỗ trợ cấu hình nào. */
export async function fastExport({ input, duration, height, audio, onProgress, isCancelled }: FastExportOptions): Promise<Blob | null> {
  const H = height, W = Math.round((H * 16) / 9 / 2) * 2;
  // Trình chiếu chủ yếu là ảnh tĩnh chuyển động chậm nên VBR 8/4 Mbps vẫn rất nét mà file nhẹ hơn nhiều.
  const vcfg = await pickVideo(W, H, H >= 1080 ? 8_000_000 : 4_000_000);
  if (!vcfg) throw new Error("Máy chưa hỗ trợ mã hoá H.264");
  const acfg = audio ? await pickAudio(audio.sampleRate) : null;

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: { codec: "avc", width: W, height: H, frameRate: FPS },
    ...(acfg && audio ? { audio: { codec: acfg.muxCodec, numberOfChannels: 2, sampleRate: audio.sampleRate } } : {}),
    fastStart: "in-memory",
    firstTimestampBehavior: "offset",
  });

  let failed: Error | null = null;
  const venc = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: (e) => { failed = e as Error; } });
  venc.configure(vcfg);

  // Tiếng: mã hoá toàn bộ nhạc đã dựng sẵn trước (nhanh, chỉ vài trăm ms).
  if (acfg && audio) {
    const aenc = new AudioEncoder({ output: (chunk, meta) => muxer.addAudioChunk(chunk, meta), error: (e) => { failed = e as Error; } });
    aenc.configure(acfg.cfg);
    const L = audio.getChannelData(0), R = audio.numberOfChannels > 1 ? audio.getChannelData(1) : L;
    const N = 1024;
    for (let i = 0; i < audio.length; i += N) {
      const n = Math.min(N, audio.length - i);
      const data = new Float32Array(n * 2);
      data.set(L.subarray(i, i + n), 0); data.set(R.subarray(i, i + n), n);
      const ad = new AudioData({ format: "f32-planar", sampleRate: audio.sampleRate, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round((i / audio.sampleRate) * 1e6), data });
      aenc.encode(ad); ad.close();
    }
    await aenc.flush(); aenc.close();
  }

  // Hình: vẽ từng khung rồi mã hoá.
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d", { alpha: false })!;
  const frames = Math.ceil(duration * FPS);
  const dt = 1e6 / FPS;
  for (let n = 0; n < frames; n++) {
    if (isCancelled()) { venc.close(); return null; }
    if (failed) throw failed;
    drawFrame(ctx, W, H, input, n / FPS);
    const frame = new VideoFrame(canvas, { timestamp: Math.round(n * dt), duration: Math.round(dt) });
    venc.encode(frame, { keyFrame: n % (FPS * 2) === 0 });
    frame.close();
    // Không để hàng đợi của bộ mã hoá phình to (tốn bộ nhớ); thỉnh thoảng nhường giao diện cập nhật tiến độ.
    while (venc.encodeQueueSize > 6) {
      // Chờ bộ mã hoá xử lý bớt: dùng sự kiện dequeue (không bị hãm khi tab ẩn như setTimeout).
      await new Promise<void>((r) => { if ("ondequeue" in venc) venc.addEventListener("dequeue", () => r(), { once: true }); else setTimeout(r, 2); });
    }
    if (n % 6 === 0) { onProgress(n / frames); await yieldUi(); }
  }
  await venc.flush();
  venc.close();
  if (failed) throw failed;
  muxer.finalize();
  onProgress(1);
  return new Blob([target.buffer], { type: "video/mp4" });
}
