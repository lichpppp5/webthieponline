"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const GA = process.env.NEXT_PUBLIC_GA_ID;
type Gtag = (...args: unknown[]) => void;

/**
 * Google Analytics 4. Chỉ chạy khi có biến NEXT_PUBLIC_GA_ID (ví dụ G-XXXXXXX).
 * Không gửi số liệu từ trang quản trị và trang soạn thiệp.
 */
export function Analytics() {
  const path = usePathname();
  const skip = path.startsWith("/admin-ad") || path.startsWith("/soan-thiep") || path.startsWith("/tao-thiep");
  useEffect(() => {
    if (!GA || skip) return;
    // gtag.js có thể chưa tải xong: đẩy vào dataLayer trước, thư viện sẽ gửi khi sẵn sàng.
    const w = window as unknown as { gtag?: Gtag; dataLayer?: unknown[]; __ga?: boolean };
    w.dataLayer = w.dataLayer || [];
    // eslint-disable-next-line prefer-rest-params
    const g: Gtag = w.gtag || function () { w.dataLayer!.push(arguments); };
    w.gtag = g;
    if (!w.__ga) { g("js", new Date()); g("config", GA, { send_page_view: false, anonymize_ip: true }); w.__ga = true; }
    g("event", "page_view", { page_path: path, page_location: window.location.href, page_title: document.title });
  }, [path, skip]);
  if (!GA) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
    </>
  );
}
