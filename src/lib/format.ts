export const WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

export function parseISODate(iso: string): Date | null {
  const [y, m, d] = (iso || "").split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : null;
}
export function fmtDot(iso: string) {
  const d = parseISODate(iso);
  if (!d) return "";
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
}
export function fmtLong(iso: string) {
  const d = parseISODate(iso);
  if (!d) return "";
  return `${WEEKDAYS[d.getDay()]}, ${fmtDot(iso)}`;
}
export function fmtDateTime(ts: string) {
  const d = new Date(ts);
  if (isNaN(+d)) return "";
  return d.toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
/** Ngày theo giờ Việt Nam, ví dụ 01/12/2027. */
export function fmtDate(ts: string) {
  const d = new Date(ts);
  return isNaN(+d) ? "" : d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });
}

export function stripVN(s: string) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^\x20-\x7E]/g, "");
}
export function slugify(s: string) {
  return stripVN(s).toLowerCase().replace(/&/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
}
export function randomId(n = 8) {
  const a = "abcdefghijkmnpqrstuvwxyz23456789";
  const b = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(b, (x) => a[x % a.length]).join("");
}
export function mapsUrl(e: { mapUrl?: string; venue?: string; address?: string }) {
  if (e.mapUrl && /^https:\/\//.test(e.mapUrl)) return e.mapUrl;
  const q = [e.venue, e.address].filter(Boolean).join(", ");
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
}
export function googleCalendarUrl(title: string, iso: string, time: string, location: string, details: string) {
  const d = parseISODate(iso);
  if (!d) return "";
  const [hh, mm] = (time || "09:00").split(":").map(Number);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh || 0, mm || 0);
  const end = new Date(+start + 3 * 3600e3);
  const f = (x: Date) => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const p = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${f(start)}/${f(end)}`, location, details });
  return "https://calendar.google.com/calendar/render?" + p.toString();
}
export function toCsv(rows: (string | number)[][]) {
  return "﻿" + rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
}
