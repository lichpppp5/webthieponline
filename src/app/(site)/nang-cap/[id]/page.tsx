import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/RequireAuth";
import { Upgrade } from "@/components/billing/Upgrade";

export const metadata: Metadata = { title: "Nâng cấp thiệp" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequireAuth>
      <Upgrade id={id} />
    </RequireAuth>
  );
}
