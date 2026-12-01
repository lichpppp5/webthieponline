"use client";
import Link from "next/link";
import { Check } from "lucide-react";
import { useSettings } from "@/lib/useSettings";
import { fmtVnd } from "@/lib/plans";
import type { PlanConfig } from "@/lib/types";
import { Reveal } from "./Reveal";

const ctaHref = (p: PlanConfig) => (p.price === 0 ? "/mau-thiep" : p.purchasable ? "/bang-dieu-khien" : "/lien-he");

/** Bảng giá đọc từ cấu hình (quản trị viên sửa được). `teaser` là bản rút gọn cho trang chủ. */
export function PricingCards({ teaser = false }: { teaser?: boolean }) {
  const { plans } = useSettings();
  if (teaser)
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p, i) => (
          <Reveal key={p.id} delay={i * 110} variant="zoom" className={`card card-hover flex flex-col gap-3 p-6 ${p.highlight ? "ring-2" : ""}`} style={p.highlight ? { ["--tw-ring-color" as string]: "var(--accent)" } : undefined}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{p.name}</h3>
              {p.highlight && <span className="pill pill-no">Phổ biến</span>}
            </div>
            <div><span className="font-display text-3xl font-bold">{fmtVnd(p.price)}</span> <span className="muted text-sm">/ {p.unit}</span></div>
            <p className="muted text-sm">{p.desc}</p>
            <Link href="/bang-gia" className={`btn mt-auto ${p.highlight ? "btn-primary" : ""}`}>Xem chi tiết</Link>
          </Reveal>
        ))}
      </div>
    );
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {plans.map((p) => (
        <div key={p.id} className={`card relative flex flex-col gap-5 p-7 ${p.highlight ? "ring-2 md:-translate-y-2" : ""}`} style={p.highlight ? { ["--tw-ring-color" as string]: "var(--accent)" } : undefined}>
          {p.highlight && <span className="pill pill-no absolute -top-3 left-7" style={{ background: "var(--accent)", color: "var(--accent-ink)" }}>Được chọn nhiều nhất</span>}
          <div>
            <h2 className="text-lg font-semibold">{p.name}</h2>
            <p className="muted mt-1 text-sm">{p.desc}</p>
          </div>
          <div><span className="font-display text-4xl font-bold">{fmtVnd(p.price)}</span> <span className="muted">/ {p.unit}</span></div>
          <ul className="flex flex-col gap-2.5 text-sm">
            {p.features.map((f) => <li key={f} className="flex gap-2"><Check size={17} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} /> {f}</li>)}
          </ul>
          <Link href={ctaHref(p)} className={`btn mt-auto ${p.highlight ? "btn-primary" : ""}`}>{p.cta}</Link>
        </div>
      ))}
    </div>
  );
}
