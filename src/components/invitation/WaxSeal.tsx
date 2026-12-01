import type { CSSProperties } from "react";
import type { Template } from "@/lib/catalog";
import { themeStyle } from "./theme";

/** Chữ khắc trên con dấu sáp; "K&A" hiện dấu & bằng chữ viết tay. */
export function WaxMono({ text }: { text: string }) {
  return (
    <span className={`wax-mono${text.length > 3 ? " sm" : ""}`}>
      {text.includes("&") ? text.split("&").flatMap((x, i) => (i ? [<i key={i}>&amp;</i>, x] : [x])) : text}
    </span>
  );
}

/** Con dấu sáp nhỏ dùng để xem trước trong trình soạn (cùng màu với mẫu đang chọn). */
export function WaxSealPreview({ t, text, style }: { t: Template; text: string; style?: CSSProperties }) {
  return (
    <span className={`wax-prev skin-${t.skin || "soft"}`} style={{ ...themeStyle(t), ...style }} aria-hidden="true">
      <span className="wax">{text ? <WaxMono text={text} /> : null}</span>
    </span>
  );
}
