"use client";
import type { EmailKind } from "./types";
import { getApi } from "./data";

/** Nhờ máy chủ gửi email về đơn. Im lặng bỏ qua khi chạy demo hoặc chưa cấu hình gửi email. */
export async function notifyOrder(orderId: string, kind: EmailKind) {
  try {
    const token = await getApi().accessToken();
    if (!token) return;
    await fetch("/api/email/order", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ orderId, kind }) });
  } catch {}
}
