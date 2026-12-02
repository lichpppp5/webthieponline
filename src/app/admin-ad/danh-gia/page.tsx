"use client";
import { useMemo, useState } from "react";
import { Eye, EyeOff, Star, Trash2 } from "lucide-react";
import { getApi } from "@/lib/data";
import type { Review } from "@/lib/types";
import { fmtDateTime } from "@/lib/format";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useLoad } from "@/components/admin/useAdmin";
import { useToast } from "@/components/site/Toast";

type Filter = "all" | "review" | "feedback" | "hidden";

export default function Page() {
  const api = getApi();
  const toast = useToast();
  const { data, reload } = useLoad(() => api.adminListReviews());
  const [f, setF] = useState<Filter>("all");
  const [confirm, setConfirm] = useState("");
  const list = useMemo(() => (data || []).filter((r) => f === "all" || (f === "hidden" ? r.hidden : r.kind === f)), [data, f]);
  const n = (k: Filter) => (data || []).filter((r) => k === "all" || (k === "hidden" ? r.hidden : r.kind === k)).length;
  const act = async (fn: () => Promise<void>, msg: string) => { try { await fn(); toast(msg); await reload(); } catch (e) { toast((e as Error).message); } };

  return (
    <>
      <AdminTitle group="Nội dung" title="Đánh giá & góp ý" desc="Đánh giá khách viết ở trang chủ (hiện công khai ngay) và góp ý riêng (chỉ quản trị viên đọc). Ẩn đánh giá không phù hợp, hoặc xoá hẳn spam." />
      <div className="seg mb-5 flex-wrap">
        {([["all", "Tất cả"], ["review", "Đánh giá"], ["feedback", "Góp ý riêng"], ["hidden", "Đang ẩn"]] as [Filter, string][]).map(([k, l]) => (
          <button key={k} className={f === k ? "on" : ""} onClick={() => setF(k)}>{l} ({n(k)})</button>
        ))}
      </div>
      {!data ? <p className="muted">Đang tải…</p> : list.length === 0 ? <div className="card p-10 text-center muted">Chưa có mục nào.</div> : (
        <div className="flex flex-col gap-3">
          {list.map((r: Review) => (
            <article key={r.id} className="card flex flex-col gap-2 p-4" style={r.hidden ? { opacity: 0.55 } : undefined}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <b>{r.name}</b>
                {r.user_id ? <span className="pill pill-yes">Thành viên{r.email ? ` · ${r.email}` : ""}</span> : <span className="pill" style={{ background: "var(--soft)", color: "var(--muted)" }}>Khách</span>}
                <span className={`pill ${r.kind === "review" ? "pill-maybe" : "pill-no"}`}>{r.kind === "review" ? "Đánh giá" : "Góp ý riêng"}</span>
                {r.rating != null && <span className="inline-flex items-center gap-0.5">{r.rating}<Star size={13} fill="#f5b301" stroke="#f5b301" /></span>}
                {r.hidden && <span className="pill" style={{ background: "var(--soft)", color: "var(--muted)" }}>Đang ẩn</span>}
                <span className="muted ml-auto text-xs">{fmtDateTime(r.created_at)}</span>
              </div>
              <p className="whitespace-pre-line text-[15px]">{r.message}</p>
              <div className="flex gap-2">
                {r.kind === "review" && (
                  <button className="btn btn-sm" onClick={() => act(() => api.adminSetReviewHidden(r.id, !r.hidden), r.hidden ? "Đã hiện lại" : "Đã ẩn khỏi trang chủ")}>
                    {r.hidden ? <><Eye size={14} /> Hiện lại</> : <><EyeOff size={14} /> Ẩn</>}
                  </button>
                )}
                {confirm === r.id ? (
                  <span className="inline-flex gap-1">
                    <button className="btn btn-sm" style={{ color: "var(--accent)" }} onClick={() => { setConfirm(""); act(() => api.adminDeleteReview(r.id), "Đã xoá"); }}>Xoá hẳn</button>
                    <button className="btn btn-sm btn-ghost" onClick={() => setConfirm("")}>Huỷ</button>
                  </span>
                ) : <button className="btn btn-sm btn-ghost" onClick={() => setConfirm(r.id)} aria-label="Xoá"><Trash2 size={14} /></button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
