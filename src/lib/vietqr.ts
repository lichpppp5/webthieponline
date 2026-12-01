import qrcode from "qrcode-generator";
import { stripVN } from "./format";

function crc16(s: string) {
  let c = 0xffff;
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, "0");
}
const tlv = (id: string, v: string) => id + String(v.length).padStart(2, "0") + v;

/** Chuỗi VietQR (chuẩn EMVCo / NAPAS 247) cho chuyển khoản tới một tài khoản. */
export function vietQrPayload(bin: string, account: string, note = "", amount?: number) {
  const acc = (account || "").replace(/\s/g, "");
  if (!bin || !/^\d{4,19}$/.test(acc)) return "";
  const mai = tlv("00", "A000000727") + tlv("01", tlv("00", bin) + tlv("01", acc)) + tlv("02", "QRIBFTTA");
  let p = tlv("00", "01") + tlv("01", amount ? "12" : "11") + tlv("38", mai) + tlv("53", "704");
  if (amount) p += tlv("54", String(Math.round(amount)));
  p += tlv("58", "VN");
  const n = stripVN(note).slice(0, 25);
  if (n) p += tlv("62", tlv("08", n));
  p += "6304";
  return p + crc16(p);
}

export function qrSvg(text: string) {
  if (!text) return "";
  const q = qrcode(0, "M");
  q.addData(text);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}
