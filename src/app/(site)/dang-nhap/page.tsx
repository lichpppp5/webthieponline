import type { Metadata } from "next";
import { AuthForm } from "@/components/site/AuthForm";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function Page() {
  return (
    <div className="container-x flex justify-center py-16">
      <AuthForm />
    </div>
  );
}
