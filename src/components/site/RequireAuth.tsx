"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const path = usePathname();
  useEffect(() => {
    if (ready && !user) router.replace(`/dang-nhap?tiep=${encodeURIComponent(path + window.location.search)}`);
  }, [ready, user, router, path]);
  if (!ready || !user) return <div className="container-x py-24 text-center muted">Đang kiểm tra đăng nhập…</div>;
  return <>{children}</>;
}
