// Nhạc nền tạo bằng Web Audio (giai điệu hộp nhạc tự soạn, không cần file nhạc).
type Seq = { bpm: number; base: number; notes: number[] };
const SEQ: Record<string, Seq> = {
  "nhe-nhang": { bpm: 84, base: 523.25, notes: [0, 4, 7, 12, 7, 4, -3, 0, 4, 9, 4, 0, -7, -3, 0, 5, 0, -3, -5, -1, 2, 7, 11, 7] },
  "vui-tuoi": { bpm: 132, base: 587.33, notes: [0, 4, 7, 4, 9, 7, 4, 2, 0, 2, 4, 7, 9, 12, 9, 7, 5, 9, 12, 9, 7, 4, 2, 4, 0, 4, 7, 12, 7, 4, 0, -1] },
  "trang-trong": { bpm: 66, base: 392, notes: [0, 7, 12, 16, 12, 7, 5, 9, 12, 17, 12, 9, 7, 11, 14, 19, 14, 11, 0, 7, 12, 16, 19, 24] },
};

/** Báo cho nhạc nền website biết có nhạc khác (thiệp, trình soạn, trình chiếu) bắt đầu phát để tự tạm dừng. */
export const OTHER_MUSIC_EVENT = "loimoi:music-start";
function announce() { try { window.dispatchEvent(new Event(OTHER_MUSIC_EVENT)); } catch {} }

class MusicBox {
  private ctx: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private next = 0;
  private seq: Seq | null = null;
  private audio: HTMLAudioElement | null = null;
  private out: GainNode | null = null;
  private rec: MediaStreamAudioDestinationNode | null = null;
  playing = false;

  private ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
    }
    if (!this.out) { this.out = this.ctx.createGain(); this.out.connect(this.ctx.destination); }
    this.ctx.resume();
    return this.ctx;
  }
  /** Luồng âm thanh của mọi thứ đang phát qua hộp nhạc, để ghi cùng video. */
  recordStream(): MediaStream | null {
    try {
      const ctx = this.ensure();
      if (!this.rec) { this.rec = ctx.createMediaStreamDestination(); this.out!.connect(this.rec); }
      return this.rec.stream;
    } catch { return null; }
  }
  setVolume(v: number) { try { this.ensure(); this.out!.gain.value = v; } catch {} }

  private tone(t: number, f: number, dur: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
    o.type = "sine"; o2.type = "triangle";
    o.frequency.value = f; o2.frequency.value = f * 2; g2.gain.value = 0.15;
    o2.connect(g2).connect(g); o.connect(g); g.connect(this.out || ctx.destination);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur * 2.4);
    o.start(t); o2.start(t); o.stop(t + dur * 2.6); o2.stop(t + dur * 2.6);
  }
  private tick = () => {
    if (!this.ctx || !this.seq) return;
    const len = 60 / this.seq.bpm / 2;
    while (this.next < this.ctx.currentTime + 0.25) {
      const n = this.seq.notes[this.step % this.seq.notes.length];
      this.tone(this.next, this.seq.base * Math.pow(2, n / 12), len);
      this.next += len;
      this.step++;
    }
  };
  playBuiltin(id: string) {
    this.stop();
    announce();
    const s = SEQ[id];
    if (!s) return false;
    try { this.ensure(); } catch { return false; }
    this.seq = s; this.step = 0; this.next = this.ctx!.currentTime + 0.05;
    this.timer = setInterval(this.tick, 80);
    this.playing = true;
    return true;
  }
  /** routed = đi qua Web Audio (để ghi vào video). File phải cùng nguồn hoặc cho phép CORS. */
  playUrl(url: string, routed = false) {
    this.stop();
    announce();
    if (!url) return false;
    this.audio = new Audio();
    if (routed) this.audio.crossOrigin = "anonymous";
    this.audio.src = url;
    this.audio.loop = true;
    if (routed) {
      try { const ctx = this.ensure(); ctx.createMediaElementSource(this.audio).connect(this.out!); } catch {}
    }
    this.audio.play().catch(() => (this.playing = false));
    this.playing = true;
    return true;
  }
  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.audio) { this.audio.pause(); this.audio = null; }
    this.playing = false;
  }
}

let box: MusicBox | null = null;
export const musicBox = () => (box ||= new MusicBox());

/** Một nốt hộp nhạc (dùng chung cho dựng nhạc trước). */
function toneTo(ctx: BaseAudioContext, dest: AudioNode, t: number, f: number, dur: number) {
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
  o.type = "sine"; o2.type = "triangle";
  o.frequency.value = f; o2.frequency.value = f * 2; g2.gain.value = 0.15;
  o2.connect(g2).connect(g); o.connect(g); g.connect(dest);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.12, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur * 2.4);
  o.start(t); o2.start(t); o.stop(t + dur * 2.6); o2.stop(t + dur * 2.6);
}

/**
 * Dựng sẵn nhạc nền dài `seconds` giây thành AudioBuffer (không phát ra loa), dùng cho xuất video nhanh.
 * - builtin: giai điệu hộp nhạc có sẵn.
 * - url: file nhạc của người dùng, lặp lại nếu ngắn hơn video.
 * Cuối bài giảm dần âm lượng trong 2,5 giây cho êm.
 */
export async function renderMusic(src: { kind: "builtin"; id: string } | { kind: "url"; url: string }, seconds: number, sampleRate = 48000): Promise<AudioBuffer | null> {
  const OAC = window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  if (!OAC || seconds <= 0) return null;
  const len = Math.ceil(seconds * sampleRate);
  const ctx = new OAC(2, len, sampleRate);
  const out = ctx.createGain();
  out.connect(ctx.destination);
  const fade = Math.min(2.5, seconds / 4);
  out.gain.setValueAtTime(1, Math.max(0, seconds - fade));
  out.gain.linearRampToValueAtTime(0, seconds);
  if (src.kind === "builtin") {
    const s = SEQ[src.id];
    if (!s) return null;
    const step = 60 / s.bpm / 2;
    for (let t = 0.05, i = 0; t < seconds; t += step, i++) toneTo(ctx, out, t, s.base * Math.pow(2, s.notes[i % s.notes.length] / 12), step);
  } else {
    try {
      const data = await (await fetch(src.url)).arrayBuffer();
      const buf = await ctx.decodeAudioData(data);
      const node = ctx.createBufferSource();
      node.buffer = buf; node.loop = buf.duration < seconds;
      node.connect(out); node.start(0);
    } catch { return null; }
  }
  return ctx.startRendering();
}
