import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/RequireAuth";
import { EditExisting } from "@/components/editor/EditExisting";

export const metadata: Metadata = { title: "Sửa thiệp" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequireAuth>
      <EditExisting id={id} />
    </RequireAuth>
  );
}
