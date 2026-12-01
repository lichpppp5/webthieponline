"use client";
import type { EmailKind } from "./types";
import { getApi } from "./data";

async function post(url: string, body: unknown) {
  const token = await getApi().accessToken();
  if (!token) return;
  await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
}

/** Nhờ máy chủ gửi email về đơn. Im lặng bỏ qua khi chạy demo hoặc chưa cấu hình gửi email. */
export async function notifyOrder(orderId: string, kind: EmailKind) {
  try { await post("/api/email/order", { orderId, kind }); } catch {}
}

/**
 * Báo quản trị viên qua Telegram: đơn mới (kèm nút Duyệt / Huỷ) hoặc tài khoản mới (kèm nút Khoá).
 * Máy chủ tự kiểm tra quyền và chỉ báo mỗi đơn / tài khoản một lần, nên gọi lại nhiều lần cũng không sao.
 */
export async function notifyTelegram(kind: "order" | "signup", id?: string) {
  try { await post("/api/telegram/notify", { kind, id }); } catch {}
}
