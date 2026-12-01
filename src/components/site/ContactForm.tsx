"use client";
import { useState } from "react";
import { getApi } from "@/lib/data";

export function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", phone: "", message: "" });
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy"); setErr("");
    try { await getApi().submitContact(f); setState("done"); }
    catch (x) { setErr((x as Error).message); setState("idle"); }
  };
  if (state === "done")
    return (
      <div className="card flex flex-col items-center justify-center gap-2 p-10 text-center">
        <h2 className="font-display text-2xl font-bold">Đã nhận tin nhắn</h2>
        <p className="muted">Cảm ơn {f.name}. Chúng tôi sẽ liên hệ lại qua {f.email || f.phone}.</p>
      </div>
    );
  return (
    <form onSubmit={submit} className="card flex flex-col gap-4 p-6 sm:p-8">
      <label className="label" htmlFor="c-name">Họ tên<input id="c-name" className="input" required maxLength={120} value={f.name} onChange={set("name")} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label" htmlFor="c-email">Email<input id="c-email" type="email" className="input" value={f.email} onChange={set("email")} /></label>
        <label className="label" htmlFor="c-phone">Số điện thoại<input id="c-phone" inputMode="tel" className="input" value={f.phone} onChange={set("phone")} /></label>
      </div>
      <label className="label" htmlFor="c-msg">Nội dung<textarea id="c-msg" className="input min-h-[140px]" required maxLength={3000} value={f.message} onChange={set("message")} /></label>
      {err && <p className="text-sm" style={{ color: "var(--accent)" }}>Chưa gửi được: {err}</p>}
      <button className="btn btn-primary self-start" disabled={state === "busy" || (!f.email && !f.phone)}>{state === "busy" ? "Đang gửi…" : "Gửi tin nhắn"}</button>
      {!f.email && !f.phone && <p className="hint">Nhập email hoặc số điện thoại để chúng tôi trả lời bạn.</p>}
    </form>
  );
}
