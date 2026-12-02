/** Chỉ cho chuyển tới đường dẫn nội bộ ("/abc"), chặn "//evil.com", "/\\evil.com" và địa chỉ có giao thức (chống open redirect). */
export function safeNext(t: string | null | undefined, fallback = "/bang-dieu-khien") {
  if (!t || !t.startsWith("/") || t.startsWith("//") || t.startsWith("/\\") || /[\u0000-\u001f]/.test(t)) return fallback;
  return t;
}
