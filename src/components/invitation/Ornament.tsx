import type { Ornament as O } from "@/lib/catalog";

export function Ornament({ kind, className = "inv-orn" }: { kind: O; className?: string }) {
  const p = { viewBox: "0 0 100 100", className, "aria-hidden": true } as const;
  switch (kind) {
    case "hy":
      return (
        <svg {...p}>
          <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth=".8" />
          <text x="50" y="66" textAnchor="middle" fontSize="46" fill="currentColor" fontFamily="serif">囍</text>
        </svg>
      );
    case "ring":
      return (
        <svg {...p} fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="40" cy="56" r="22" /><circle cx="60" cy="56" r="22" />
          <path d="M54 28l6-8 6 8-6 6z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "leaf":
      return (
        <svg {...p} fill="currentColor">
          <path d="M50 92V30" stroke="currentColor" strokeWidth="2" fill="none" />
          <path d="M50 40c-14-2-22-12-24-24 14 1 22 10 24 24zM50 40c14-2 22-12 24-24-14 1-22 10-24 24zM50 62c-16-2-25-12-28-26 16 1 25 11 28 26zM50 62c16-2 25-12 28-26-16 1-25 11-28 26z" opacity=".85" />
          <circle cx="50" cy="24" r="5" />
        </svg>
      );
    case "bow":
      return (
        <svg {...p} fill="currentColor">
          <g transform="translate(18 26)">
            <path d="M32 18C26 8 12 2 6 6s-2 20 8 22c6 1 13-3 18-8zM32 18c6-10 20-16 26-12s2 20-8 22c-6 1-13-3-18-8z" />
            <path d="M29 21l-9 26 7-2 4 6 3-28zM35 21l9 26-7-2-4 6-3-28z" opacity=".85" />
            <ellipse cx="32" cy="19" rx="5.5" ry="6" />
          </g>
        </svg>
      );
    case "moon":
      return (
        <svg {...p} fill="currentColor">
          <path d="M58 10a40 40 0 1 0 30 62A33 33 0 1 1 58 10z" />
          <path d="M78 20l1.8 6.2L86 28l-6.2 1.8L78 36l-1.8-6.2L70 28l6.2-1.8zM20 22l1.2 4 4 1.2-4 1.2-1.2 4-1.2-4-4-1.2 4-1.2z" opacity=".75" />
          <circle cx="86" cy="52" r="1.8" opacity=".6" /><circle cx="14" cy="60" r="1.4" opacity=".5" />
        </svg>
      );
    case "star":
      return (
        <svg {...p} fill="currentColor">
          <path d="M50 8l5 37 37 5-37 5-5 37-5-37-37-5 37-5z" />
          <path d="M80 18l2 9 9 2-9 2-2 9-2-9-9-2 9-2zM22 70l1.5 6 6 1.5-6 1.5-1.5 6-1.5-6-6-1.5 6-1.5z" opacity=".7" />
        </svg>
      );
    case "blossom":
      return (
        <svg {...p} fill="currentColor">
          <g transform="translate(50 50)">
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse key={r} rx="11" ry="20" cy="-20" transform={`rotate(${r})`} />
            ))}
            <circle r="7" fill="#fff" opacity=".8" />
          </g>
        </svg>
      );
    case "balloon":
      return (
        <svg {...p}>
          <path d="M38 60q-2 18 8 34M64 56q4 20-6 38" stroke="currentColor" fill="none" strokeWidth="1.5" />
          <ellipse cx="38" cy="38" rx="18" ry="22" fill="#ef4b5a" />
          <ellipse cx="64" cy="34" rx="16" ry="20" fill="#4b7bef" />
          <ellipse cx="32" cy="32" rx="4" ry="7" fill="#fff" opacity=".5" />
        </svg>
      );
    case "cake":
      return (
        <svg {...p} fill="currentColor">
          <rect x="20" y="56" width="60" height="30" rx="6" />
          <rect x="28" y="40" width="44" height="18" rx="5" opacity=".7" />
          <rect x="48" y="22" width="4" height="16" />
          <path d="M50 10c4 5 4 9 0 11-4-2-4-6 0-11z" />
        </svg>
      );
    case "cloud":
      return (
        <svg {...p} fill="currentColor">
          <path d="M28 70a16 16 0 0 1 2-32 22 22 0 0 1 42 4 14 14 0 0 1-2 28z" />
          <circle cx="76" cy="24" r="8" opacity=".8" />
        </svg>
      );
    case "ribbon":
      return (
        <svg {...p} fill="currentColor">
          <path d="M50 46c-10-14-30-20-30-6s20 12 30 6zM50 46c10-14 30-20 30-6s-20 12-30 6z" />
          <circle cx="50" cy="46" r="6" />
          <path d="M46 50l-14 36 10-4 6 8 4-38zM54 50l14 36-10-4-6 8-4-38z" opacity=".85" />
        </svg>
      );
    case "house":
      return (
        <svg {...p} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
          <path d="M18 48L50 20l32 28" /><path d="M26 42v38h48V42" /><path d="M44 80V60h12v20" />
          <circle cx="50" cy="40" r="4" fill="currentColor" />
        </svg>
      );
    case "lotus":
      return (
        <svg {...p} fill="currentColor">
          <path d="M50 22c8 10 10 24 0 40-10-16-8-30 0-40z" />
          <path d="M50 62c-4-14-14-24-28-26 2 14 12 24 28 26zM50 62c4-14 14-24 28-26-2 14-12 24-28 26z" opacity=".85" />
          <path d="M50 64c-10-4-24-4-36 2 10 8 24 8 36-2zM50 64c10-4 24-4 36 2-10 8-24 8-36-2z" opacity=".65" />
          <path d="M20 80h60" stroke="currentColor" strokeWidth="1.5" fill="none" opacity=".6" />
        </svg>
      );
    case "wave":
      return (
        <svg {...p} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <circle cx="50" cy="34" r="12" fill="currentColor" stroke="none" opacity=".85" />
          <path d="M12 60q9-8 19 0t19 0 19 0 19 0" />
          <path d="M12 72q9-8 19 0t19 0 19 0 19 0" opacity=".7" />
          <path d="M12 84q9-8 19 0t19 0 19 0 19 0" opacity=".45" />
        </svg>
      );
    case "deco":
      return (
        <svg {...p} fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M50 12 88 50 50 88 12 50z" />
          <path d="M50 24 76 50 50 76 24 50z" />
          <path d="M50 12v76M12 50h76" opacity=".5" />
          <path d="M50 36l14 14-14 14-14-14z" fill="currentColor" />
        </svg>
      );
    case "monogram":
      return (
        <svg {...p} fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="50" cy="50" r="44" />
          <circle cx="50" cy="50" r="40" opacity=".5" />
          <path d="M50 60s-9-5.6-9-11.4a4.8 4.8 0 0 1 9-2.5 4.8 4.8 0 0 1 9 2.5C59 54.4 50 60 50 60z" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}
