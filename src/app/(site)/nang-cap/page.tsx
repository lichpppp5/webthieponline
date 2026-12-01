import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/RequireAuth";
import { Upgrade } from "@/components/billing/Upgrade";

export const metadata: Metadata = { title: "Nâng cấp tài khoản" };

export default function Page() {
  return (
    <RequireAuth>
      <Upgrade />
    </RequireAuth>
  );
}
