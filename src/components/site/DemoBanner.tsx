"use client";
import { useAuth } from "./AuthProvider";

export function DemoBanner() {
  const { mode, ready } = useAuth();
  if (!ready || mode !== "demo") return null;
  return (
    <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "var(--soft)" }}>
      <b>Chế độ demo:</b> dữ liệu đang lưu trong trình duyệt này. Nối Supabase (xem README) để khách ở mọi nơi cùng xem thiệp và gửi xác nhận.
    </div>
  );
}
