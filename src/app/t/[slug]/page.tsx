import type { Metadata } from "next";
import { PublicInvitation } from "@/components/invitation/PublicInvitation";

export const metadata: Metadata = { title: "Thiệp mời", robots: { index: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ k?: string }> }) {
  const { slug } = await params;
  const { k } = await searchParams;
  return <PublicInvitation slug={slug} code={k} />;
}
