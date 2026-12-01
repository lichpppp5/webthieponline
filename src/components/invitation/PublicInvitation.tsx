"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getApi } from "@/lib/data";
import type { Invitation } from "@/lib/types";
import { CATMAP, getTemplate } from "@/lib/catalog";
import { useAuth } from "@/components/site/AuthProvider";
import { InvitationView } from "./InvitationView";
import { limitsOf, planOf } from "@/lib/plans";
import { useSettings } from "@/lib/useSettings";

export function PublicInvitation({ slug, code }: { slug: string; code?: string }) {
  const { user, ready } = useAuth();
  const [inv, setInv] = useState<Invitation | null | undefined>(undefined);
  const [guest, setGuest] = useState<{ id: string; name: string } | null>(null);
  const settings = useSettings();

  useEffect(() => {
    if (!ready) return;
    const api = getApi();
    api.getPublicInvitation(slug).then(async (i) => {
      setInv(i);
      if (!i) return;
      const t = getTemplate(i.template);
      const c = CATMAP[t.cat];
      document.title = c.two ? `${i.content.name1} & ${i.content.name2} · Thiệp mời` : `${i.content.name1} · Thiệp mời`;
      if (code) api.getGuestName(i.id, code).then(setGuest).catch(() => {});
      if (i.status === "published" && i.owner !== user?.id) {
        const k = `loimoi-view-${i.id}`;
        try { if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, "1"); api.recordView(slug); } } catch { api.recordView(slug); }
      }
    }).catch(() => setInv(null));
  }, [slug, code, ready, user?.id]);

  if (inv === undefined) return <div className="grid min-h-screen place-items-center muted">Đang mở thiệp…</div>;
  if (!inv)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-display text-3xl font-bold">Không tìm thấy thiệp</h1>
        <p className="muted max-w-sm">Thiệp có thể chưa được phát hành hoặc đường link đã bị đổi. Hãy hỏi lại người gửi.</p>
        <Link href="/" className="btn">Về trang chủ</Link>
      </div>
    );
  const t = getTemplate(inv.template);
  return (
    <div style={{ background: t.paper, minHeight: "100vh" }}>
      {inv.status !== "published" && (
        <div className="sticky top-0 z-50 bg-amber-100 px-4 py-2 text-center text-sm text-amber-900">
          Thiệp đang ở chế độ nháp, chỉ bạn xem được. <Link href={`/soan-thiep/${inv.id}`} className="underline">Phát hành</Link> để gửi khách.
        </div>
      )}
      <div className="mx-auto max-w-xl shadow-2xl">
        <InvitationView content={inv.content} templateId={inv.template} mode="live" invitationId={inv.id} guest={guest} showBrand={!limitsOf(settings, planOf(inv)).hideBrand} />
      </div>
    </div>
  );
}
