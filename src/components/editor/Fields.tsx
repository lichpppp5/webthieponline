"use client";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

export function Panel({ title, hint, right, children, defaultOpen = true }: { title: string; hint?: string; right?: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="card">
      <div className="flex items-center gap-3 px-5 py-4">
        <button type="button" className="flex flex-1 items-center gap-2 text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
          <ChevronDown size={18} className={`muted transition ${open ? "" : "-rotate-90"}`} />
          <span className="font-semibold">{title}</span>
          {hint && <span className="muted hidden text-xs sm:inline">{hint}</span>}
        </button>
        {right}
      </div>
      {open && <div className="flex flex-col gap-4 border-t px-5 py-5" style={{ borderColor: "var(--line)" }}>{children}</div>}
    </section>
  );
}

export function Text({ id, label, value, onChange, placeholder, type = "text", hint, maxLength = 200 }: { id: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; hint?: string; maxLength?: number }) {
  return (
    <label className="label" htmlFor={id}>
      {label}
      <input id={id} className="input" type={type} value={value} placeholder={placeholder} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

export function Area({ id, label, value, onChange, placeholder, rows = 3 }: { id: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <label className="label" htmlFor={id}>
      {label}
      <textarea id={id} className="input" rows={rows} value={value} placeholder={placeholder} maxLength={1000} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Select({ id, label, value, onChange, options, hint }: { id: string; label: string; value: string; onChange: (v: string) => void; options: [string, string][]; hint?: string }) {
  return (
    <label className="label" htmlFor={id}>
      {label}
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

export function Toggle({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm" style={{ borderColor: "var(--line)" }}>
      {label}
      <span className="relative inline-flex">
        <input id={id} type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-6 w-10 rounded-full transition" style={{ background: checked ? "var(--accent)" : "var(--line)" }} />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition" style={{ transform: checked ? "translateX(16px)" : "none" }} />
      </span>
    </label>
  );
}

export function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}
