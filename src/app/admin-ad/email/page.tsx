"use client";
import { adminFetch } from "@/lib/adminFetch";
import { useEffect, useState } from "react";
import { Loader2, Save, Send } from "lucide-react";
import type { EmailKind } from "@/lib/types";
import { getApi } from "@/lib/data";
import { BANKMAP } from "@/lib/catalog";
import { fmtVnd } from "@/lib/plans";
import { SITE } from "@/lib/site";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useSettingsEditor } from "@/components/admin/useAdmin";
import { useToast } from "@/components/site/Toast";

const KINDS: [EmailKind, string, string][] = [
  ["order_created", "Hướng dẫn thanh toán", "Gửi cho khách ngay khi tạo đơn chuyển khoản."],
  ["order_paid", "Đã nâng cấp", "Gửi khi đơn được duyệt (bấm tay hoặc tự động qua SePay/Casso)."],
  ["order_failed", "Chưa nhận được tiền", "Gửi khi quản trị viên bấm “Từ chối”."],
];
const VARS = ["{goi}", "{thoi_han}", "{so_tien}", "{ma_don}", "{ngan_hang}", "{so_tk}", "{chu_tk}", "{link}", "{email}", "{ten_web}"];
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));

export default function Page() {
  const { s, update, save, dirty, saving } = useSettingsEditor();
  const toast = useToast();
  const [kind, setKind] = useState<EmailKind>("order_created");
  const [status, setStatus] = useState<{ email: boolean; server: boolean } | null>(null);
  const [to, setTo] = useState("");
  const [sending, setSending] = useState(false);
  useEffect(() => { adminFetch("/api/email/status").then((r) => r.json()).then(setStatus).catch(() => setStatus({ email: false, server: false })); }, []);

  if (!s) return <><AdminTitle group="Hệ thống" title="Email" /><p className="muted">Đang tải…</p></>;
  const tpl = s.emails[kind];
  const set = (patch: Partial<typeof tpl>) => update((x) => ({ ...x, emails: { ...x.emails, [kind]: { ...x.emails[kind], ...patch } } }));
  const sample: Record<string, string> = {
    thiep: "Minh Khôi & Thu An", goi: "Cao cấp", so_tien: fmtVnd(s.plans.find((p) => p.id === "premium")?.price || 0), ma_don: "TOABC123",
    ngan_hang: BANKMAP[s.bank.bin] || "(chưa chọn ngân hàng)", so_tk: s.bank.account || "(chưa nhập)", chu_tk: s.bank.holder || "(chưa nhập)",
    link: `${SITE.url}/nang-cap`, thoi_han: "2 năm", email: "khach@vi-du.vn", ten_web: SITE.name,
  };
  const ready = status?.email && status?.server;
  const test = async () => {
    if (dirty) return toast("Hãy lưu thay đổi trước khi gửi thử");
    setSending(true);
    try {
      const token = await getApi().accessToken();
      const r = await fetch("/api/email/test", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token || ""}` }, body: JSON.stringify({ kind, to }) });
      const j = (await r.json()) as { ok: boolean; error?: string };
      toast(j.ok ? "Đã gửi email thử" : j.error || "Gửi không thành công");
    } catch (e) { toast((e as Error).message); }
    setSending(false);
  };

  return (
    <>
      <AdminTitle group="Hệ thống" title="Email" desc="Email tự động gửi cho khách về đơn nâng gói. Sửa tiêu đề và nội dung, dùng biến trong ngoặc nhọn để chèn thông tin của từng đơn.">
        <button className="btn btn-primary" onClick={save} disabled={!dirty || saving}>{saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Lưu thay đổi</button>
      </AdminTitle>
      {status && !ready && (
        <div className="card mb-6 p-4 text-sm" style={{ borderColor: "#d08a00" }}>
          <b>Chưa gửi được email.</b> <span className="muted">Cần nối Supabase và thêm biến môi trường máy chủ:</span>
          <ul className="muted mt-1 list-disc pl-5">
            {!status.server && <li><code>SUPABASE_SERVICE_ROLE_KEY</code> (Supabase → Project Settings → API)</li>}
            {!status.email && <li><code>RESEND_API_KEY</code> và <code>EMAIL_FROM</code> (tạo tài khoản miễn phí tại resend.com, xác minh tên miền, ví dụ EMAIL_FROM = “ThiepMungOnline &lt;thong-bao@ten-mien.vn&gt;”)</li>}
          </ul>
          <p className="muted mt-1">Bạn vẫn soạn và lưu mẫu email được; chúng sẽ được dùng ngay khi cấu hình xong.</p>
        </div>
      )}
      <div className="seg mb-5 flex-wrap">{KINDS.map(([k, l]) => <button key={k} className={kind === k ? "on" : ""} onClick={() => setKind(k)}>{l}</button>)}</div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card flex flex-col gap-4 p-5">
          <p className="muted text-sm">{KINDS.find((x) => x[0] === kind)![2]}</p>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={tpl.on} onChange={(e) => set({ on: e.target.checked })} />Bật email này</label>
          <label className="label">Tiêu đề<input className="input" value={tpl.subject} onChange={(e) => set({ subject: e.target.value })} /></label>
          <label className="label">Nội dung<textarea className="input min-h-[260px] font-mono text-[13px]" value={tpl.body} onChange={(e) => set({ body: e.target.value })} /></label>
          <div className="flex flex-wrap gap-1.5">{VARS.map((v) => <button key={v} className="pill" style={{ background: "var(--soft)", color: "var(--fg)" }} onClick={() => set({ body: tpl.body + v })} title="Chèn vào cuối nội dung">{v}</button>)}</div>
        </section>
        <section className="flex flex-col gap-4">
          <div className="card p-5">
            <p className="hint">Xem trước với dữ liệu ví dụ</p>
            <p className="mt-2 font-semibold">{fill(tpl.subject, sample)}</p>
            <div className="mt-3 whitespace-pre-wrap rounded-xl p-4 text-sm leading-relaxed" style={{ background: "var(--bg)" }}>{fill(tpl.body, sample)}</div>
          </div>
          <div className="card flex flex-wrap items-end gap-3 p-5">
            <label className="label min-w-[220px] flex-1">Gửi thử tới<input className="input" type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="Để trống = email của bạn" /></label>
            <button className="btn" onClick={test} disabled={!ready || sending}>{sending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} Gửi thử</button>
          </div>
        </section>
      </div>
    </>
  );
}
