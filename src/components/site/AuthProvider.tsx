"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { AppUser } from "@/lib/types";
import { getApi } from "@/lib/data";
import { notifyTelegram } from "@/lib/notify";

/** Báo quản trị viên có tài khoản mới (máy chủ chỉ báo mỗi tài khoản một lần; trình duyệt chỉ hỏi một lần mỗi phiên). */
function reportSignup(user: AppUser | null) {
  if (!user) return;
  try {
    const k = `tg-signup-${user.id}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
  } catch {}
  notifyTelegram("signup");
}

interface AuthState { user: AppUser | null; ready: boolean; mode: "supabase" | "demo" }
const Ctx = createContext<AuthState>({ user: null, ready: false, mode: "demo" });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, ready: false, mode: "demo" });
  useEffect(() => {
    const api = getApi();
    api.getUser().then((user) => { setState({ user, ready: true, mode: api.mode }); if (api.mode === "supabase") reportSignup(user); });
    return api.onAuthChange((user) => { setState({ user, ready: true, mode: api.mode }); if (api.mode === "supabase") reportSignup(user); });
  }, []);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
