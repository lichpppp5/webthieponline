import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/RequireAuth";
import { Editor } from "@/components/editor/Editor";

export const metadata: Metadata = { title: "Tạo thiệp" };

export default async function Page({ searchParams }: { searchParams: Promise<{ mau?: string }> }) {
  const { mau } = await searchParams;
  return (
    <RequireAuth>
      <Editor templateId={mau} />
    </RequireAuth>
  );
}
