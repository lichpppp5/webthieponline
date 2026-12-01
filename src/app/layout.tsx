import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/site/AuthProvider";
import { ToastProvider } from "@/components/site/Toast";
import { SITE } from "@/lib/site";
import { Analytics } from "@/components/site/Analytics";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} · Thiệp mời online cho mọi dịp vui`, template: `%s · ${SITE.name}` },
  description: "Tạo thiệp cưới, sinh nhật, thôi nôi, khai trương, tân gia online đẹp trong vài phút. Xác nhận tham dự, sổ lưu bút, mã VietQR mừng cưới và link riêng cho từng khách.",
  openGraph: { type: "website", locale: "vi_VN", siteName: SITE.name },
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg", apple: "/favicon.svg" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#fffbfa" };

const FONTS =
  "https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Great+Vibes&family=Dancing+Script:wght@500;700&family=Lora:ital,wght@0,500;0,600;1,500&family=Baloo+2:wght@500;700;800&display=swap";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={FONTS} />
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("loimoi-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}` }} />
      </head>
      <body>
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
