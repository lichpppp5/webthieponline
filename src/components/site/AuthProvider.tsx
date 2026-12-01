"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { AppUser } from "@/lib/types";
import { getApi } from "@/lib/data";

interface AuthState { user: AppUser | null; ready: boolean; mode: "supabase" | "demo" }
const Ctx = createContext<AuthState>({ user: null, ready: false, mode: "demo" });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, ready: false, mode: "demo" });
  useEffect(() => {
    const api = getApi();
    api.getUser().then((user) => setState({ user, ready: true, mode: api.mode }));
    return api.onAuthChange((user) => setState({ user, ready: true, mode: api.mode }));
  }, []);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
