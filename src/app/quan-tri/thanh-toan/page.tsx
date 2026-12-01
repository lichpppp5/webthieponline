"use client";
import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { getApi } from "@/lib/data";
import type { Order, OrderStatus, PlanId } from "@/lib/types";
import { PLAN_LABEL, fmtVnd, monthsLabel } from "@/lib/plans";
import { fmtDateTime } from "@/lib/format";
import { AdminTitle, StatCard } from "@/components/admin/AdminShell";
import { DAY, since, useLoad } from "@/components/admin/useAdmin";
import { StatusPill } from "@/components/billing/Upgrade";
import { useToast } from "@/components/site/Toast";
import { notifyOrder } from "@/lib/notify";

const PERIODS: [string, number | null][] = [["7 ngày", 7], ["30 ngày", 30], ["90 ngày", 90], ["365 ngày", 365], ["Tất cả", null]];
const SERIES: { plan: PlanId; color: string }[] = [{ plan: "premium", color: "#a8445c" }, { plan: "studio", color: "#d4a23c" }];
const METHOD: Record<Order["method"], string> = { transfer: "Chuyển khoản", code: "Nhận bằng mã", manual: "Thủ công" };
const isRevenue = (o: Order) => o.status === "paid" && o.method === "transfer";
const when = (o: Order) => +new Date(o.paid_at || o.created_at);

export default function Page() {
  const api = getApi();
  const toast = useToast();
  const { data: orders, reload } = useLoad(() => api.adminListOrders());
  const [period, setPeriod] = useState<number | null>(30);
  const [showCode, setShowCode] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [status, setStatus] = useState<"all" | OrderStatus>("all");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");

  const inPeriod = useMemo(() => (orders || []).filter((o) => when(o) >= since(period)), [orders, period]);
  const stats = useMemo(() => {
    const rev = inPeriod.filter(isRevenue);
    const sum = rev.reduce((n, o) => n + o.amount, 0);
    const notRev = inPeriod.filter((o) => o.status === "paid" && o.method !== "transfer");
    return {
      sum, count: rev.length, avg: rev.length ? sum / rev.length : 0,
      discount: rev.reduce((n, o) => n + o.discount, 0),
      pending: inPeriod.filter((o) => o.status === "pending" && o.method === "transfer").length,
      failed: inPeriod.filter((o) => o.status === "failed").length,
      code: notRev.filter((o) => o.method === "code").length,
      manual: notRev.filter((o) => o.method === "manual").length,
    };
  }, [inPeriod]);

  const list = useMemo(() => {
    const nq = q.trim().toUpperCase();
    return inPeriod.filter((o) =>
      (status === "all" || o.status === status) &&
      (o.method === "transfer" || (o.method === "code" && showCode) || (o.method === "manual" && showManual)) &&
      // Dán cả dòng sao kê ngân hàng vào ô tìm cũng được: khớp khi dòng đó chứa mã đơn.
      (!nq || nq.replace(/\s/g, "").includes(o.code) || o.code.includes(nq) || o.email.toUpperCase().includes(nq) || o.invitation_slug.toUpperCase().includes(nq)),
    );
  }, [inPeriod, status, q, showCode, showManual]);

  const act = async (o: Order, s: OrderStatus) => {
    setBusy(o.id);
    try {
      await api.adminSetOrderStatus(o.id, s);
      if (s === "paid" || s === "failed") notifyOrder(o.id, s === "paid" ? "order_paid" : "order_failed");
      toast(s === "paid" ? `Đã xác nhận ${o.code}, tài khoản ${o.email} đã lên gói ${PLAN_LABEL[o.plan]}` : `Đã từ chối ${o.code}`);
      await reload();
    } catch (e) { toast((e as Error).message); }
    setBusy("");
  };

  return (
    <>
      <AdminTitle group="Kinh doanh" title="Thanh toán" desc="Theo dõi mọi giao dịch nâng gói. Doanh thu chỉ tính chuyển khoản đã xác nhận, không gồm gói nhận bằng mã khuyến mãi và đổi gói thủ công." />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="seg" role="tablist" aria-label="Khoảng thời gian">
          {PERIODS.map(([l, d]) => <button key={l} className={period === d ? "on" : ""} onClick={() => setPeriod(d)} role="tab" aria-selected={period === d}>{l}</button>)}
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2 text-sm">
          <label className="fpill"><input type="checkbox" checked={showCode} onChange={(e) => setShowCode(e.target.checked)} /> Nhận gói bằng mã <span className="muted">· {stats.code}</span></label>
          <label className="fpill"><input type="checkbox" checked={showManual} onChange={(e) => setShowManual(e.target.checked)} /> Đổi thủ công <span className="muted">· {stats.manual}</span></label>
          <span className="muted text-xs">Không tính vào doanh thu</span>
        </div>
      </div>
      {!orders ? <p className="muted">Đang tải…</p> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label={`Doanh thu · ${PERIODS.find((p) => p[1] === period)?.[0]}`} value={fmtVnd(stats.sum)} sub={`${stats.count} giao dịch thành công`} dot="#6b6470" />
            <StatCard label="Giá trị trung bình" value={fmtVnd(stats.avg)} sub={`Đã giảm qua mã: ${fmtVnd(stats.discount)}`} dot="#c9962f" />
            <StatCard label="Chờ / từ chối" value={`${stats.pending} / ${stats.failed}`} sub="Giao dịch chuyển khoản" dot="#a8445c" />
            <StatCard label="Không tính doanh thu" value={String(stats.code + stats.manual)} sub={`${stats.code} nhận bằng mã · ${stats.manual} thủ công`} dot="#2a2230" />
          </div>
          <RevenueChart orders={inPeriod.filter(isRevenue)} days={period} />

          <section className="card mt-6 overflow-hidden">
            <div className="flex flex-wrap items-center gap-3 border-b p-4" style={{ borderColor: "var(--line)" }}>
              <h2 className="font-semibold">Giao dịch</h2>
              <div className="seg">
                {([["all", "Tất cả"], ["pending", "Chờ"], ["paid", "Đã trả"], ["failed", "Từ chối"], ["cancelled", "Đã hủy"]] as const).map(([k, l]) => (
                  <button key={k} className={status === k ? "on" : ""} onClick={() => setStatus(k)}>{l}</button>
                ))}
              </div>
              <label className="relative ml-auto w-full sm:w-80">
                <Search size={15} className="muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input className="input !py-2 pl-9 text-sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Mã đơn, email, hoặc dán dòng sao kê" aria-label="Tìm giao dịch" />
              </label>
            </div>
            <div className="overflow-x-auto">
              <table className="adm-table">
                <thead><tr><th>Mã / nội dung CK</th><th className="text-right">Số tiền</th><th>Trạng thái</th><th>Gói</th><th>Áp dụng cho</th><th>Hình thức</th><th>Thời gian</th></tr></thead>
                <tbody>
                  {list.map((o) => (
                    <tr key={o.id}>
                      <td><code className="font-semibold">{o.code}</code><div className="muted text-xs">{o.email}</div></td>
                      <td className="text-right tabular-nums"><b>{fmtVnd(o.amount)}</b>{o.discount > 0 && <div className="muted text-xs">−{fmtVnd(o.discount)} ({o.promo})</div>}</td>
                      <td className="whitespace-nowrap">
                        <StatusPill status={o.status} />
                        {o.status === "pending" && (
                          <span className="mt-1.5 flex gap-1.5">
                            <button className="btn btn-sm btn-primary" disabled={busy === o.id} onClick={() => act(o, "paid")}><Check size={14} /> Đã nhận tiền</button>
                            <button className="btn btn-sm" disabled={busy === o.id} onClick={() => act(o, "failed")}><X size={14} /> Từ chối</button>
                          </span>
                        )}
                        {o.status === "failed" && <button className="btn btn-sm mt-1.5 block" disabled={busy === o.id} onClick={() => act(o, "paid")}>Duyệt lại</button>}
                      </td>
                      <td>{PLAN_LABEL[o.plan]}{o.plan !== "free" && <div className="muted text-xs">{monthsLabel(o.months || 0)}</div>}</td>
                      <td className="max-w-[160px] truncate">{o.invitation_slug ? `Thiệp /t/${o.invitation_slug}` : "Cả tài khoản"}</td>
                      <td>{METHOD[o.method]}</td>
                      <td className="whitespace-nowrap">{fmtDateTime(o.created_at)}</td>
                    </tr>
                  ))}
                  {list.length === 0 && <tr><td colSpan={7} className="muted py-10 text-center">Không có giao dịch.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
          <BankEvents />
          <p className="muted mt-4 text-xs">Cách đối soát: mở ứng dụng ngân hàng, xem giao dịch đến có nội dung bắt đầu bằng “TO”, đối chiếu mã và số tiền rồi bấm “Đã nhận tiền” (hoặc bấm Duyệt ngay trên Telegram). Tài khoản của khách sẽ tự lên gói.</p>
        </>
      )}
    </>
  );
}

/** Biểu đồ cột doanh thu theo ngày (hoặc theo tháng khi khoảng thời gian dài), chồng theo gói. */
function RevenueChart({ orders, days }: { orders: Order[]; days: number | null }) {
  const [table, setTable] = useState(false);
  const monthly = days == null || days > 90;
  const buckets = useMemo(() => {
    const keyOf = (t: number) => { const d = new Date(t); return monthly ? `${d.getFullYear()}-${d.getMonth()}` : d.toDateString(); };
    const labelOf = (t: number) => { const d = new Date(t); return monthly ? `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getFullYear()).slice(2)}` : `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`; };
    const start = days == null ? Math.min(Date.now(), ...orders.map(when)) : Date.now() - (days - 1) * DAY;
    const out: { key: string; label: string; v: Record<string, number> }[] = [];
    const d = new Date(start); d.setHours(0, 0, 0, 0); if (monthly) d.setDate(1);
    while (+d <= Date.now()) {
      out.push({ key: keyOf(+d), label: labelOf(+d), v: {} });
      if (monthly) d.setMonth(d.getMonth() + 1); else d.setDate(d.getDate() + 1);
    }
    const idx = new Map(out.map((b, i) => [b.key, i]));
    orders.forEach((o) => { const i = idx.get(keyOf(when(o))); if (i != null) out[i].v[o.plan] = (out[i].v[o.plan] || 0) + o.amount; });
    return out;
  }, [orders, days, monthly]);
  const max = Math.max(100000, ...buckets.map((b) => Object.values(b.v).reduce((n, x) => n + x, 0)));
  const nice = (() => { const p = Math.pow(10, Math.floor(Math.log10(max))); return Math.ceil(max / p) * p; })();
  const W = 900, H = 240, L = 44, B = 24, bw = (W - L) / buckets.length;
  const step = Math.ceil(buckets.length / 15);
  const k = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}tr` : n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));
  return (
    <section className="card mt-6 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Doanh thu theo {monthly ? "tháng" : "ngày"}</h2>
        <div className="flex gap-4 text-xs">{SERIES.map((s) => <span key={s.plan} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />{PLAN_LABEL[s.plan]}</span>)}</div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label="Biểu đồ doanh thu">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1={L} x2={W} y1={(H - B) * (1 - f)} y2={(H - B) * (1 - f)} stroke="var(--line)" strokeDasharray={f ? "3 4" : undefined} />
            <text x={L - 8} y={(H - B) * (1 - f) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">{k(nice * f)}</text>
          </g>
        ))}
        {buckets.map((b, i) => {
          let y = H - B;
          const total = Object.values(b.v).reduce((n, x) => n + x, 0);
          return (
            <g key={b.key}>
              <title>{`${b.label}: ${fmtVnd(total)}`}</title>
              {SERIES.map((s) => {
                const v = b.v[s.plan] || 0;
                if (!v) return null;
                const h = (v / nice) * (H - B);
                y -= h;
                return <rect key={s.plan} x={L + i * bw + bw * 0.2} y={y} width={Math.max(2, bw * 0.6)} height={h} rx={Math.min(4, bw * 0.15)} fill={s.color} />;
              })}
              {i % step === 0 && <text x={L + i * bw + bw / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="var(--muted)">{b.label}</text>}
            </g>
          );
        })}
      </svg>
      <button className="muted mt-2 text-xs underline" onClick={() => setTable(!table)}>{table ? "Ẩn" : "Xem"} bảng số liệu</button>
      {table && (
        <table className="adm-table mt-2 text-sm">
          <thead><tr><th>{monthly ? "Tháng" : "Ngày"}</th>{SERIES.map((s) => <th key={s.plan} className="text-right">{PLAN_LABEL[s.plan]}</th>)}</tr></thead>
          <tbody>{buckets.filter((b) => Object.keys(b.v).length).map((b) => <tr key={b.key}><td>{b.label}</td>{SERIES.map((s) => <td key={s.plan} className="text-right tabular-nums">{fmtVnd(b.v[s.plan] || 0)}</td>)}</tr>)}</tbody>
        </table>
      )}
    </section>
  );
}

const RESULT: Record<string, [string, string]> = {
  matched: ["Đã tự xác nhận", "pill-yes"], amount_low: ["Thiếu tiền", "pill-no"], no_order: ["Không thấy đơn", "pill-maybe"],
  no_code: ["Không có mã đơn", ""], already_paid: ["Đơn đã trả trước đó", ""],
};

/** Các giao dịch ngân hàng nhận qua webhook SePay / Casso (chỉ có khi đã nối Supabase và cấu hình webhook). */
function BankEvents() {
  const api = getApi();
  const { data } = useLoad(() => api.adminListPaymentEvents());
  if (!data || data.length === 0) return null;
  return (
    <section className="card mt-6 overflow-hidden">
      <h2 className="border-b p-4 font-semibold" style={{ borderColor: "var(--line)" }}>Tiền về tài khoản (tự động)</h2>
      <div className="overflow-x-auto">
        <table className="adm-table">
          <thead><tr><th>Thời gian</th><th>Nguồn</th><th className="text-right">Số tiền</th><th>Nội dung</th><th>Kết quả</th></tr></thead>
          <tbody>
            {data.map((e) => {
              const [l, c] = RESULT[e.result] || [e.result, ""];
              return (
                <tr key={e.id}>
                  <td className="whitespace-nowrap">{fmtDateTime(e.created_at)}</td>
                  <td>{e.provider}</td>
                  <td className="text-right tabular-nums">{fmtVnd(e.amount)}</td>
                  <td className="max-w-[260px] truncate" title={e.content}>{e.content}</td>
                  <td><span className={`pill ${c}`} style={c ? undefined : { background: "var(--soft)", color: "var(--muted)" }}>{l}</span>{e.order_code && <code className="ml-2 text-xs">{e.order_code}</code>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
