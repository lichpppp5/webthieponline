import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/site/AuthForm";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function Page() {
  return (
    <div className="container-x flex justify-center py-16">
      <Suspense fallback={<div className="card w-full max-w-md p-9 muted">Đang tải…</div>}>
        <AuthForm />
      </Suspense>
    </div>
  );
}
