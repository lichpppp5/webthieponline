"use client";
import { useEffect, useRef } from "react";
import { defaultContent, samplePhotosFor } from "@/lib/catalog";
import { useSettings } from "@/lib/useSettings";
import { InvitationView } from "@/components/invitation/InvitationView";
import { Device } from "./Device";

/**
 * Thiệp mẫu thật trong khung điện thoại, cuộn sẵn tới một mục (at = số thứ tự mục .inv-sec, 0 = bìa).
 * Dùng để minh hoạ tính năng bằng chính giao diện thiệp.
 */
export function PhoneDemo({ template, at = 0, height = 560, className = "" }: { template: string; at?: number; height?: number; className?: string }) {
  const settings = useSettings();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || !at) return;
    const go = () => {
      const sec = el.querySelectorAll<HTMLElement>(".inv-sec")[at - 1];
      if (sec) el.scrollTop = Math.max(0, sec.offsetTop - 12);
    };
    go();
    const t = setTimeout(go, 600);
    return () => clearTimeout(t);
  }, [at, settings]);
  const content = { ...defaultContent(template), photos: samplePhotosFor(template, settings) };
  return (
    <div className={`mx-auto w-[290px] max-w-full ${className}`}>
      <Device scrollRef={box} style={{ height: height + 24 }}>
        <InvitationView content={content} templateId={template} mode="preview" showBrand={false} />
      </Device>
    </div>
  );
}
