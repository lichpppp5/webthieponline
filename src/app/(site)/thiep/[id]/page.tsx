import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/RequireAuth";
import { Manage } from "@/components/dashboard/Manage";

export const metadata: Metadata = { title: "Quản lý thiệp" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequireAuth>
      <Manage id={id} />
    </RequireAuth>
  );
}
