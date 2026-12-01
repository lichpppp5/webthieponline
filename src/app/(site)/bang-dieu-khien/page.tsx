import type { Metadata } from "next";
import { RequireAuth } from "@/components/site/RequireAuth";
import { Dashboard } from "@/components/dashboard/Dashboard";

export const metadata: Metadata = { title: "Thiệp của tôi" };

export default function Page() {
  return (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  );
}
