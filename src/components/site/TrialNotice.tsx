"use client";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";

/**
 * Khi website đã đưa lên mạng nhưng chưa nối Supabase, báo rõ cho mọi người biết
 * dữ liệu chỉ lưu trong trình duyệt (không giả vờ là đã lưu thật).
 */
export function TrialNotice() {
  const { mode, ready } = useAuth();
  const [local, setLocal] = useState(true);
  useEffect(() => setLocal(/^(localhost|127\.0\.0\.1|\[::1\]|.*\.local|192\.168\.|10\.)/.test(window.location.hostname)), []);
  if (!ready || mode !== "demo" || local) return null;
  return <div className="bg-amber-100 px-4 py-1.5 text-center text-[13px] text-amber-900">Website đang chạy thử: thiệp và tài khoản chỉ lưu trên trình duyệt này, khách ở máy khác chưa xem được.</div>;
}
