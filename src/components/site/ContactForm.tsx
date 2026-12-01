"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { getApi } from "@/lib/data";

export const TOPICS = ["Làm thiệp hộ", "Gói & thanh toán", "Lỗi khi soạn thiệp", "Doanh nghiệp / số lượng lớn", "Khác"] as const;

/** Biểu mẫu liên hệ. Chủ đề được ghi vào đầu nội dung tin nhắn. Chọn chủ đề từ ngoài qua sự kiện "contact-topic". */
export function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", phone: "", message: "" });
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  useEffect(() => {
    const on = (e: Event) => setTopic((e as CustomEvent<string>).detail);
    window.addEventListener("contact-topic", on);
    return () => window.removeEventListener("contact-topic", on);
  }, []);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy"); setErr("");
    try { await getApi().submitContact({ ...f, message: `[${topic}] ${f.message}` }); setState("done"); }
    catch (x) { setErr((x as Error).message); setState("idle"); }
  };
  if (state === "done")
    return (
      <div className="card flex flex-col items-center justify-center gap-3 p-10 text-center">
        <CheckCircle2 size={44} style={{ color: "#1f9d5a" }} />
        <h2 className="font-display text-2xl font-bold">Đã nhận tin nhắn</h2>
        <p className="muted max-w-sm">Cảm ơn {f.name}. Chúng tôi sẽ liên hệ lại qua {f.email || f.phone} sớm nhất có thể.</p>
        <button className="btn btn-sm mt-2" onClick={() => { setF({ name: "", email: "", phone: "", message: "" }); setState("idle"); }}>Gửi tin nhắn khác</button>
      </div>
    );
  return (
    <form onSubmit={submit} className="card flex flex-col gap-4 p-6 sm:p-8" id="lien-he-form">
      <div>
        <span className="label mb-2 block">Bạn cần hỗ trợ về</span>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Chủ đề">
          {TOPICS.map((t) => (
            <button type="button" key={t} role="radio" aria-checked={topic === t} className={`chip${topic === t ? " on" : ""}`} onClick={() => setTopic(t)}>{t}</button>
          ))}
        </div>
      </div>
      <label className="label" htmlFor="c-name">Họ tên<input id="c-name" className="input" required maxLength={120} value={f.name} onChange={set("name")} autoComplete="name" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="label" htmlFor="c-phone">Số điện thoại / Zalo<input id="c-phone" inputMode="tel" className="input" value={f.phone} onChange={set("phone")} autoComplete="tel" /></label>
        <label className="label" htmlFor="c-email">Email<input id="c-email" type="email" className="input" value={f.email} onChange={set("email")} autoComplete="email" /></label>
      </div>
      <label className="label" htmlFor="c-msg">Nội dung<textarea id="c-msg" className="input min-h-[140px]" required maxLength={2900} value={f.message} onChange={set("message")}
        placeholder={topic === "Làm thiệp hộ" ? "Dịp gì, ngày nào, bạn muốn phong cách ra sao…" : topic === "Lỗi khi soạn thiệp" ? "Bạn đang làm bước nào, thấy thông báo gì…" : ""} /></label>
      {err && <p className="text-sm" style={{ color: "var(--accent)" }}>Chưa gửi được: {err}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" disabled={state === "busy" || (!f.email && !f.phone)}>{state === "busy" ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Gửi tin nhắn</button>
        {!f.email && !f.phone && <p className="hint">Nhập số điện thoại hoặc email để chúng tôi trả lời bạn.</p>}
      </div>
    </form>
  );
}
