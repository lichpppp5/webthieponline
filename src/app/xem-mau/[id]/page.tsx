import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CATMAP, TEMPLATES, TPLMAP, defaultContent } from "@/lib/catalog";
import { InvitationView } from "@/components/invitation/InvitationView";

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ id: t.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const t = TPLMAP[id];
  return { title: t ? `Mẫu ${t.name}` : "Mẫu thiệp" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = TPLMAP[id];
  if (!t) notFound();
  const same = TEMPLATES.filter((x) => x.cat === t.cat && x.id !== t.id);
  return (
    <div style={{ background: t.paper, minHeight: "100vh" }}>
      <div className="sticky top-0 z-20 border-b bg-white/85 backdrop-blur" style={{ borderColor: "rgba(0,0,0,.08)" }}>
        <div className="mx-auto flex h-14 max-w-xl items-center gap-2 px-4">
          <Link href="/mau-thiep" className="btn btn-sm btn-ghost"><ArrowLeft size={16} /> Mẫu khác</Link>
          <span className="truncate text-sm font-semibold">{t.name} · {CATMAP[t.cat].short}</span>
          <Link href={`/tao-thiep?mau=${t.id}`} className="btn btn-sm btn-primary ml-auto">Dùng mẫu này</Link>
        </div>
      </div>
      <div className="mx-auto max-w-xl shadow-2xl">
        <InvitationView content={defaultContent(t.id)} templateId={t.id} mode="sample" showBrand={false} />
      </div>
      {same.length > 0 && (
        <div className="mx-auto flex max-w-xl flex-wrap justify-center gap-2 px-4 py-8">
          {same.map((x) => <Link key={x.id} href={`/xem-mau/${x.id}`} className="btn btn-sm">Xem mẫu {x.name}</Link>)}
        </div>
      )}
    </div>
  );
}
