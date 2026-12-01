"use client";
import { useEffect, useMemo, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { BANKS, BANKMAP } from "@/lib/catalog";
import { qrSvg, vietQrPayload } from "@/lib/vietqr";
import { fmtVnd } from "@/lib/plans";
import { stripVN } from "@/lib/format";
import { AdminTitle } from "@/components/admin/AdminShell";
import { useAuth } from "@/components/site/AuthProvider";
import { useSettingsEditor } from "@/components/admin/useAdmin";

export default function Page() {
  const { s, update, save, dirty, saving } = useSettingsEditor();
  const bank = s?.bank;
  const premium = s?.plans.find((p) => p.id === "premium");
  const svg = useMemo(() => (bank?.bin && bank.account ? qrSvg(vietQrPayload(bank.bin, bank.account, "TOABC123", premium?.price || 0)) : ""), [bank?.bin, bank?.account, premium?.price]);
  const { mode } = useAuth();
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(process.env.NEXT_PUBLIC_SITE_URL || window.location.origin), []);
  const setBank = (patch: Partial<NonNullable<typeof bank>>) => update((x) => ({ ...x, bank: { ...x.bank, ...patch } }));
  return (
    <>
      <AdminTitle group="Hệ thống" title="Tài khoản nhận tiền" desc="Khách nâng gói sẽ chuyển khoản vào tài khoản này qua mã VietQR, kèm nội dung là mã đơn (bắt đầu bằng TO).">
        <button className="btn btn-primary" onClick={save} disabled={!dirty || saving}>{saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Lưu thay đổi</button>
      </AdminTitle>
      {!s || !bank ? <p className="muted">Đang tải…</p> : (
        <div className="grid gap-6 md:grid-cols-[1fr_auto]">
          <div className="card flex flex-col gap-4 p-5">
            <label className="label">Ngân hàng
              <select className="input" value={bank.bin} onChange={(e) => setBank({ bin: e.target.value })}>
                <option value="">Chọn ngân hàng</option>
                {BANKS.map(([bin, name]) => <option key={bin} value={bin}>{name}</option>)}
              </select>
            </label>
            <label className="label">Số tài khoản<input className="input" inputMode="numeric" value={bank.account} onChange={(e) => setBank({ account: e.target.value.replace(/\s/g, "") })} /></label>
            <label className="label">Tên chủ tài khoản<input className="input uppercase" value={bank.holder} onChange={(e) => setBank({ holder: stripVN(e.target.value).toUpperCase() })} placeholder="NGUYEN VAN A" /></label>
            <p className="hint">Nên dùng tài khoản có thông báo biến động số dư để đối soát nhanh trong trang Thanh toán.</p>
          </div>
          <div className="card flex flex-col items-center gap-2 p-5">
            <p className="text-sm font-semibold">Xem thử mã khách sẽ quét</p>
            {svg ? <div className="h-48 w-48 rounded-xl bg-white p-3" dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="muted grid h-48 w-48 place-items-center rounded-xl p-4 text-center text-sm" style={{ background: "var(--soft)" }}>Chọn ngân hàng và nhập số tài khoản</div>}
            <p className="muted text-center text-xs">{BANKMAP[bank.bin] || ""} · {fmtVnd(premium?.price || 0)} · nội dung TOABC123</p>
          </div>
        </div>
      )}
      <section className="card mt-6 p-5 text-sm">
        <h2 className="text-base font-semibold">Tự xác nhận khi tiền về (không cần bấm tay)</h2>
        <p className="muted mt-1">Dùng dịch vụ đọc biến động số dư như <b>SePay</b> hoặc <b>Casso</b> (có gói miễn phí). Khi có tiền vào kèm nội dung TOxxxxxx đúng số tiền, đơn được duyệt và thiệp lên gói ngay.</p>
        {mode === "demo" && <p className="mt-2 rounded-lg px-3 py-2" style={{ background: "var(--soft)" }}>Tính năng này cần nối Supabase. Ở chế độ demo, hãy xác nhận đơn bằng tay trong trang Thanh toán.</p>}
        <ol className="mt-3 list-decimal space-y-1.5 pl-5">
          <li>Thêm vào biến môi trường của máy chủ (Vercel → Settings → Environment Variables): <code>SUPABASE_SERVICE_ROLE_KEY</code> (Supabase → Project Settings → API → service_role) và <code>PAYMENT_WEBHOOK_KEY</code> (một chuỗi bí mật bạn tự đặt, dài và khó đoán).</li>
          <li>Trong SePay/Casso, liên kết đúng tài khoản ngân hàng ở trên, rồi tạo webhook:
            <div className="mt-1.5 grid gap-1">
              <span>Địa chỉ (URL): <code className="break-all">{origin}/api/thanh-toan/webhook</code></span>
              <span>Xác thực: SePay chọn “API Key” và dán <code>PAYMENT_WEBHOOK_KEY</code>; Casso dán vào ô “Secure token”.</span>
            </div>
          </li>
          <li>Thử chuyển một khoản nhỏ với nội dung là mã của một đơn đang chờ. Kết quả hiện ở mục “Tiền về tài khoản (tự động)” trong trang Thanh toán.</li>
        </ol>
      </section>
    </>
  );
}
