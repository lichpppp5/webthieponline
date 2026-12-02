import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { AnnouncementBar } from "@/components/site/SiteInfo";
import { TrialNotice } from "@/components/site/TrialNotice";
import { SiteMusic } from "@/components/site/SiteMusic";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TrialNotice />
      <AnnouncementBar />
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <SiteMusic />
    </>
  );
}
