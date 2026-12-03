import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TEMPLATES, TPLMAP, isTemplateHidden } from "@/lib/catalog";
import { SamplePreview } from "@/components/invitation/SamplePreview";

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
  const same = TEMPLATES.filter((x) => x.cat === t.cat && x.id !== t.id && !isTemplateHidden(x));
  return (
    <div style={{ background: t.paper, minHeight: "100vh" }}>
      <SamplePreview templateId={t.id} withBar />
      {same.length > 0 && (
        <div className="mx-auto flex max-w-xl flex-wrap justify-center gap-2 px-4 py-8">
          {same.map((x) => <Link key={x.id} href={`/xem-mau/${x.id}`} className="btn btn-sm">Xem mẫu {x.name}</Link>)}
        </div>
      )}
    </div>
  );
}
