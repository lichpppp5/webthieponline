"use client";
import { useEffect, useRef } from "react";
import { getApi } from "@/lib/data";
import { useAuth } from "./AuthProvider";

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

type Gsi = {
  accounts: { id: {
    initialize(o: Record<string, unknown>): void;
    prompt(cb?: (n: unknown) => void): void;
    cancel(): void;
  } };
};

/** Tải thư viện Google Identity Services một lần. */
let gsiPromise: Promise<Gsi> | null = null;
function loadGsi(): Promise<Gsi> {
  const w = window as unknown as { google?: Gsi };
  if (w.google?.accounts?.id) return Promise.resolve(w.google);
  gsiPromise ||= new Promise((ok, bad) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true; s.defer = true;
    s.onload = () => (w.google ? ok(w.google) : bad(new Error("Không tải được Google")));
    s.onerror = () => { gsiPromise = null; bad(new Error("Không tải được Google")); };
    document.head.appendChild(s);
  });
  return gsiPromise;
}

/** nonce chống dùng lại mã: gửi bản băm SHA-256 cho Google, bản gốc cho Supabase để đối chiếu. */
async function makeNonce() {
  const raw = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/[+/=]/g, "");
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  const hashed = Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return { raw, hashed };
}

export const oneTapAvailable = () => !!CLIENT_ID && getApi().mode === "supabase" && getApi().googleEnabled;

/**
 * Google One Tap: tự hiện bảng chọn tài khoản Google (góc trên bên phải trên máy tính, phía dưới trên điện thoại)
 * khi khách chưa đăng nhập mở trang Đăng ký / Đăng nhập. Chọn tài khoản là vào luôn, lần đầu thì tự tạo tài khoản.
 * Cần NEXT_PUBLIC_GOOGLE_CLIENT_ID (Google Cloud) và Google đã bật trong Supabase. Khách tắt bảng thì Google tự tạm ẩn một thời gian.
 */
export function GoogleOneTap({ context = "signin", onSuccess, onError }: { context?: "signin" | "signup" | "use"; onSuccess?: () => void; onError?: (m: string) => void }) {
  const { user, ready } = useAuth();
  const shown = useRef(false);
  const cbs = useRef({ onSuccess, onError });
  cbs.current = { onSuccess, onError };

  useEffect(() => {
    if (!ready || user || shown.current || !oneTapAvailable()) return;
    shown.current = true;
    let cancelled = false;
    (async () => {
      try {
        const [g, nonce] = await Promise.all([loadGsi(), makeNonce()]);
        if (cancelled) return;
        g.accounts.id.initialize({
          client_id: CLIENT_ID,
          nonce: nonce.hashed,
          context,
          ux_mode: "popup",
          auto_select: false,
          cancel_on_tap_outside: false,
          itp_support: true,
          use_fedcm_for_prompt: true,
          callback: async (res: { credential?: string }) => {
            if (!res.credential) return;
            try { await getApi().signInWithGoogleIdToken(res.credential, nonce.raw); cbs.current.onSuccess?.(); }
            catch (e) { cbs.current.onError?.((e as Error).message); }
          },
        });
        g.accounts.id.prompt();
      } catch { /* không có mạng tới Google: vẫn còn nút "Tiếp tục với Google" */ }
    })();
    return () => { cancelled = true; try { (window as unknown as { google?: Gsi }).google?.accounts.id.cancel(); } catch {} };
  }, [ready, user, context]);
  return null;
}
