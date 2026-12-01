"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

/** Nút chuyển giao diện sáng / tối. Lựa chọn được nhớ trong trình duyệt. */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);
  const flip = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try { localStorage.setItem("loimoi-theme", next ? "dark" : "light"); } catch {}
  };
  return (
    <button className="theme-btn grid h-9 w-9 place-items-center rounded-full border" onClick={flip} aria-label={dark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"} title={dark ? "Giao diện sáng" : "Giao diện tối"}>
      {dark ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}
