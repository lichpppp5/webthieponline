import Link from "next/link";

/** Biểu tượng ThiepMungOnline: phong bì có con dấu trái tim. Dùng được ở 32px. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4708f" />
          <stop offset="1" stopColor="#d93d66" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#logo-g)" />
      <g className="logo-env">
        <rect x="6.5" y="9.5" width="19" height="14" rx="2.6" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M7.4 10.8 13.2 15.4M24.6 10.8 18.8 15.4" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
      </g>
      <path className="logo-heart" d="M16 20.6s-3.9-2.4-3.9-5a2.1 2.1 0 0 1 3.9-1.1 2.1 2.1 0 0 1 3.9 1.1c0 2.6-3.9 5-3.9 5z" fill="#ffd27a" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="logo group flex items-center gap-2.5" aria-label="ThiepMungOnline – trang chủ">
      <LogoMark />
      <span className="font-display text-[22px] font-bold tracking-tight">
        ThiepMung<span className="logo-word">Online</span>
      </span>
    </Link>
  );
}
