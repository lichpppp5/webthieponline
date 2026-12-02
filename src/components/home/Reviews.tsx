"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BadgeCheck, Loader2, MessageSquareHeart, Send, Star } from "lucide-react";
import { getApi } from "@/lib/data";
import type { PublicReview, ReviewKind } from "@/lib/types";
import { reviewError } from "@/lib/reviews";
import { useAuth } from "@/components/site/AuthProvider";
import { useToast } from "@/components/site/Toast";

const fmtDate = (s: string) => {
  const d = new Date(s);
  return isNaN(+d) ? "" : d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
};

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} fill={i <= Math.round(value) ? "#f5b301" : "none"} stroke={i <= Math.round(value) ? "#f5b301" : "currentColor"} className={i <= Math.round(value) ? "" : "muted"} />)}
    </span>
  );
}

/**
 * Đánh giá & góp ý trên trang chủ. Ai cũng viết được:
 * - chưa đăng nhập: bắt buộc nhập tên;
 * - thành viên: tên không bắt buộc, đánh giá có nhãn "Thành viên".
 * "Góp ý riêng" chỉ gửi cho quản trị viên, không hiện công khai.
 */
export function Reviews() {
  const { user, ready } = useAuth();
  const toast = useToast();
  const [list, setList] = useState<PublicReview[] | null>(null);
  const [kind, setKind] = useState<ReviewKind>("review");
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [trap, setTrap] = useState(""); // ô ẩn chống bot: người thật không thấy, không điền
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [showAll, setShowAll] = useState(false);

  const load = useCallback(() => getApi().listReviews().then(setList).catch(() => setList([])), []);
  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => {
    if (!list?.length) return null;
    const avg = list.reduce((n, r) => n + r.rating, 0) / list.length;
    return { avg, count: list.length };
  }, [list]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (trap) return;
    const r = { name, rating: kind === "review" ? rating : null, kind, message };
    const bad = reviewError(r, !!user);
    if (bad) { setErr(bad); return; }
    setBusy(true);
    try {
      await getApi().submitReview(r);
      setMessage("");
      if (!user) setName(name.trim());
      toast(kind === "review" ? "Cảm ơn bạn đã đánh giá!" : "Đã gửi góp ý tới chúng tôi. Cảm ơn bạn!");
      if (kind === "review") load();
    } catch (x) { setErr((x as Error).message); }
    setBusy(false);
  };

  const shown = showAll ? list || [] : (list || []).slice(0, 6);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
      <form onSubmit={submit} className="card flex h-fit flex-col gap-4 p-6" aria-label="Viết đánh giá hoặc góp ý">
        <div className="seg self-start" role="tablist" aria-label="Loại">
          <button type="button" role="tab" aria-selected={kind === "review"} className={kind === "review" ? "on" : ""} onClick={() => setKind("review")}>Đánh giá</button>
          <button type="button" role="tab" aria-selected={kind === "feedback"} className={kind === "feedback" ? "on" : ""} onClick={() => setKind("feedback")}>Góp ý riêng</button>
        </div>
        <p className="muted -mt-1 text-sm">
          {kind === "review" ? "Đánh giá của bạn sẽ hiện công khai trên trang này." : "Góp ý chỉ gửi tới đội ngũ ThiepMungOnline, không hiện công khai."}
        </p>

        {kind === "review" && (
          <div className="flex items-center gap-1" role="radiogroup" aria-label="Số sao" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((i) => {
              const on = i <= (hover || rating);
              return (
                <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} sao`} onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} className="p-0.5 transition-transform hover:scale-110">
                  <Star size={28} fill={on ? "#f5b301" : "none"} stroke={on ? "#f5b301" : "currentColor"} className={on ? "" : "muted"} />
                </button>
              );
            })}
            <span className="muted ml-2 text-sm">{["", "Chưa hài lòng", "Tạm được", "Khá tốt", "Rất tốt", "Tuyệt vời"][hover || rating]}</span>
          </div>
        )}

        <label className="label">
          <span>Tên của bạn {ready && !user ? <b style={{ color: "var(--accent)" }}>*</b> : <span className="hint">(không bắt buộc)</span>}</span>
          <input className="input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder={user ? "Để trống sẽ hiện “Thành viên”" : "Ví dụ: Minh Anh"} required={ready && !user} autoComplete="name" />
          {ready && !user && <span className="hint">Bắt buộc với khách chưa đăng nhập. Thành viên đã đăng ký có thể bỏ trống.</span>}
        </label>
        <label className="label">
          {kind === "review" ? "Cảm nhận của bạn" : "Nội dung góp ý"}
          <textarea className="input min-h-[110px]" value={message} maxLength={1000} onChange={(e) => setMessage(e.target.value)} required
            placeholder={kind === "review" ? "Bạn thấy thiệp mời, cách dùng, khách mời phản hồi thế nào?" : "Tính năng bạn muốn có, lỗi bạn gặp…"} />
          <span className="hint text-right">{message.trim().length}/1000</span>
        </label>
        <input type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" name="website" />
        {err && <p className="text-sm" style={{ color: "var(--accent)" }} role="alert">{err}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} {kind === "review" ? "Gửi đánh giá" : "Gửi góp ý"}</button>
      </form>

      <div className="flex min-w-0 flex-col gap-4">
        {stats && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-4xl font-bold">{stats.avg.toFixed(1)}</span>
            <div><Stars value={stats.avg} size={18} /><p className="muted text-sm">{stats.count} đánh giá</p></div>
          </div>
        )}
        {list === null && <p className="muted">Đang tải đánh giá…</p>}
        {list && list.length === 0 && (
          <div className="card flex flex-col items-center gap-2 p-10 text-center">
            <MessageSquareHeart size={28} style={{ color: "var(--accent)" }} />
            <p className="font-semibold">Chưa có đánh giá nào</p>
            <p className="muted text-sm">Hãy là người đầu tiên chia sẻ cảm nhận của bạn.</p>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {shown.map((r) => (
            <article key={r.id} className="card flex flex-col gap-2 p-5">
              <div className="flex items-center justify-between gap-2">
                <Stars value={r.rating} />
                <span className="muted text-xs">{fmtDate(r.created_at)}</span>
              </div>
              <p className="whitespace-pre-line text-[15px] leading-relaxed">{r.message}</p>
              <p className="mt-auto flex items-center gap-1.5 pt-1 text-sm font-semibold">
                {r.name}
                {r.member && <span className="pill pill-yes inline-flex items-center gap-1"><BadgeCheck size={12} /> Thành viên</span>}
              </p>
            </article>
          ))}
        </div>
        {list && list.length > 6 && (
          <button className="btn self-start" onClick={() => setShowAll(!showAll)}>{showAll ? "Thu gọn" : `Xem thêm ${list.length - 6} đánh giá`}</button>
        )}
      </div>
    </div>
  );
}
