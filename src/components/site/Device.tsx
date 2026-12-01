import type { CSSProperties, ReactNode, Ref } from "react";

/** Phần "máy" phủ lên màn hình: thanh trạng thái, đảo camera, vạch vuốt, ánh kính (dùng chung cho khung lớn và thẻ mẫu). */
export function ScreenChrome() {
  return (
    <>
      <div className="device-status" aria-hidden="true">
        <span>9:41</span>
        <span className="device-icons">
          <svg viewBox="0 0 18 12" width="17" height="11"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" /><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" /><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" /></svg>
          <svg viewBox="0 0 16 12" width="15" height="11"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.5 6.9a6.4 6.4 0 0 1 9 0l-1.5 1.5a4.3 4.3 0 0 0-6 0zM1.2 4.6a9.6 9.6 0 0 1 13.6 0l-1.5 1.5a7.5 7.5 0 0 0-10.6 0z" fill="currentColor" /></svg>
          <svg viewBox="0 0 27 12" width="25" height="11"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="17" height="8" rx="1.8" fill="currentColor" /><path d="M24.5 4v4a2 2 0 0 0 0-4z" fill="currentColor" opacity=".45" /></svg>
        </span>
      </div>
      <span className="device-island" aria-hidden="true" />
      <span className="device-home" aria-hidden="true" />
      <span className="device-glare" aria-hidden="true" />
    </>
  );
}

/**
 * Khung điện thoại giống máy thật: viền kim loại, nút cạnh, màn hình cuộn được bên trong.
 * scrollRef trỏ vào vùng cuộn (để tự cuộn tới một mục của thiệp).
 */
export function Device({ children, small = false, lite = false, scrollRef, className = "", style }: {
  children: ReactNode; small?: boolean; scrollRef?: Ref<HTMLDivElement>; className?: string; style?: CSSProperties;
  /** Khung trưng bày (trang chủ…): phần thiệp ngoài màn hình không vẽ, không chạy hiệu ứng, cho trang cuộn mượt. */
  lite?: boolean;
}) {
  return (
    <div className={`device${small ? " device-sm" : ""}${lite ? " device-lite" : ""} ${className}`} style={style}>
      {!small && (
        <>
          <span className="device-btn device-btn-a" aria-hidden="true" />
          <span className="device-btn device-btn-v1" aria-hidden="true" />
          <span className="device-btn device-btn-v2" aria-hidden="true" />
          <span className="device-btn device-btn-p" aria-hidden="true" />
        </>
      )}
      <div className="device-screen">
        <div className="device-scroll" ref={scrollRef}>{children}</div>
        <ScreenChrome />
      </div>
    </div>
  );
}
