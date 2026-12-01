"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getApi } from "@/lib/data";
import type { Invitation } from "@/lib/types";
import { useAuth } from "@/components/site/AuthProvider";
import { Editor } from "./Editor";

export function EditExisting({ id }: { id: string }) {
  const { user } = useAuth();
  const [inv, setInv] = useState<Invitation | null | undefined>(undefined);
  useEffect(() => { getApi().getInvitation(id).then(setInv).catch(() => setInv(null)); }, [id]);
  if (inv === undefined) return <div className="container-x py-24 text-center muted">Đang tải thiệp…</div>;
  if (!inv || inv.owner !== user?.id)
    return (
      <div className="container-x flex flex-col items-center gap-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Không mở được thiệp</h1>
        <p className="muted">Thiệp không tồn tại hoặc thuộc tài khoản khác.</p>
        <Link href="/bang-dieu-khien" className="btn btn-primary">Về Thiệp của tôi</Link>
      </div>
    );
  return <Editor initial={inv} />;
}
