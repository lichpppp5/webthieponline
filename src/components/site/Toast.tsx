"use client";
import { createContext, useCallback, useContext, useState } from "react";

const Ctx = createContext<(msg: string) => void>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<{ id: number; msg: string }[]>([]);
  const push = useCallback((msg: string) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { id, msg }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 2800);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {items.map((i) => (
          <div key={i.id} className="rounded-xl px-4 py-2.5 text-sm font-medium shadow-lg" style={{ background: "var(--fg)", color: "var(--bg)" }}>{i.msg}</div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);

export async function copyText(text: string, toast: (m: string) => void, done = "Đã sao chép") {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch { toast("Không sao chép được, hãy chọn và sao chép thủ công"); }
}
