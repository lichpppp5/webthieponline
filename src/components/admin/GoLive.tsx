"use client";
import { adminFetch } from "@/lib/adminFetch";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { useSettings } from "@/lib/useSettings";

type Status = { supabase: boolean; server: boolean; email: boolean; webhook: boolean; telegram: boolean; cron: boolean; ga: boolean; siteUrl: boolean };

/** Danh sách việc cần làm để website chạy bằng dữ liệu thật. */
export function GoLive() {
  const s = useSettings();
  const [st, setSt] = useState<Status | null>(null);
  useEffect(() => { adminFetch("/api/status").then((r) => r.json()).then(setSt).catch(() => null); }, []);
  if (!st) return null;
  const items: [boolean, string, string, string?][] = [
    [st.supabase, "Nối Supabase (dữ liệu thật, dùng chung mọi thiết bị)", "Chưa nối: website đang chạy thử, dữ liệu chỉ nằm trong trình duyệt. Làm theo README mục “Chạy thật với Supabase”."],
    [st.siteUrl, "Địa chỉ website (NEXT_PUBLIC_SITE_URL)", "Dùng để tạo link gửi khách và link trong email."],
    [!!(s.bank.bin && s.bank.account && s.bank.holder), "Tài khoản ngân hàng nhận tiền nâng gói", "Khách chưa thanh toán được khi chưa có.", "/admin-ad/cai-dat"],
    [!!(s.site.email || s.site.phone), "Thông tin liên hệ thật", "Hiện ở chân trang và trang Liên hệ.", "/admin-ad/website"],
    [st.server, "Khoá máy chủ (SUPABASE_SERVICE_ROLE_KEY)", "Cần cho Telegram, email, webhook ngân hàng và hết hạn gói. Thêm vào biến môi trường Vercel."],
    [st.telegram, "Duyệt đơn & báo tài khoản mới qua Telegram", "Nhận tin báo kèm nút Duyệt / Khoá ngay trên điện thoại.", "/admin-ad/telegram"],
    [st.cron, "Tự hết hạn gói hằng ngày (CRON_SECRET)", "Đặt biến CRON_SECRET trên Vercel; lịch chạy đã có sẵn trong vercel.json."],
    [st.webhook, "Tự xác nhận chuyển khoản (SePay / Casso)", "Không bắt buộc: khi chưa có, bạn bấm “Đã nhận tiền” trong trang Thanh toán.", "/admin-ad/cai-dat"],
    [st.email, "Gửi email cho khách (Resend)", "Không bắt buộc.", "/admin-ad/email"],
    [st.ga, "Google Analytics (NEXT_PUBLIC_GA_ID)", "Không bắt buộc."],
  ];
  const done = items.filter((i) => i[0]).length;
  if (done === items.length) return null;
  return (
    <section className="card mb-6 p-5">
      <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Chuẩn bị chạy thật</h2><span className="muted text-sm">{done}/{items.length} mục</span></div>
      <ul className="mt-3 flex flex-col gap-2.5 text-sm">
        {items.map(([ok, title, hint, href]) => (
          <li key={title} className="flex gap-2.5">
            {ok ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" style={{ color: "#1f9d5a" }} /> : <Circle size={18} className="mt-0.5 shrink-0" style={{ color: "var(--muted)" }} />}
            <div>
              <b style={ok ? { color: "var(--muted)", fontWeight: 500 } : undefined}>{title}</b>
              {!ok && <p className="muted">{hint} {href && <Link href={href} className="underline">Mở cài đặt</Link>}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
