// Âm lịch Việt Nam (múi giờ UTC+7), theo thuật toán thiên văn phổ biến của Hồ Ngọc Đức.
const F = Math.floor;
const PI = Math.PI;

function jdFromDate(dd: number, mm: number, yy: number) {
  const a = F((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
  let jd = dd + F((153 * m + 2) / 5) + 365 * y + F(y / 4) - F(y / 100) + F(y / 400) - 32045;
  if (jd < 2299161) jd = dd + F((153 * m + 2) / 5) + 365 * y + F(y / 4) - 32083;
  return jd;
}
function newMoon(k: number, tz: number) {
  const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
  let J = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  J += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mp = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const Fq = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C += -0.4068 * Math.sin(Mp * dr) + 0.0161 * Math.sin(dr * 2 * Mp);
  C -= 0.0004 * Math.sin(dr * 3 * Mp);
  C += 0.0104 * Math.sin(dr * 2 * Fq) - 0.0051 * Math.sin(dr * (M + Mp));
  C += -0.0074 * Math.sin(dr * (M - Mp)) + 0.0004 * Math.sin(dr * (2 * Fq + M));
  C += -0.0004 * Math.sin(dr * (2 * Fq - M)) - 0.0006 * Math.sin(dr * (2 * Fq + Mp));
  C += 0.001 * Math.sin(dr * (2 * Fq - Mp)) + 0.0005 * Math.sin(dr * (2 * Mp + M));
  const dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return F(J + C - dt + 0.5 + tz / 24);
}
function sunLong(jdn: number, tz: number) {
  const T = (jdn - 2451545.5 - tz / 24) / 36525, T2 = T * T, dr = PI / 180;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L -= PI * 2 * F(L / (PI * 2));
  return F((L / PI) * 6);
}
function month11(yy: number, tz: number) {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = F(off / 29.530588853);
  let nm = newMoon(k, tz);
  if (sunLong(nm, tz) >= 9) nm = newMoon(k - 1, tz);
  return nm;
}
function leapOffset(a11: number, tz: number) {
  const k = F((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0, i = 1, arc = sunLong(newMoon(k + i, tz), tz);
  do { last = arc; i++; arc = sunLong(newMoon(k + i, tz), tz); } while (arc !== last && i < 14);
  return i - 1;
}

export interface LunarDate { day: number; month: number; year: number; leap: boolean }

export function solarToLunar(dd: number, mm: number, yy: number, tz = 7): LunarDate {
  const dn = jdFromDate(dd, mm, yy);
  const k = F((dn - 2415021.076998695) / 29.530588853);
  let ms = newMoon(k + 1, tz);
  if (ms > dn) ms = newMoon(k, tz);
  let a11 = month11(yy, tz), b11 = a11, ly: number;
  if (a11 >= ms) { ly = yy; a11 = month11(yy - 1, tz); } else { ly = yy + 1; b11 = month11(yy + 1, tz); }
  const ld = dn - ms + 1;
  const diff = F((ms - a11) / 29);
  let leap = false, lm = diff + 11;
  if (b11 - a11 > 365) {
    const lo = leapOffset(a11, tz);
    if (diff >= lo) { lm = diff + 10; if (diff === lo) leap = true; }
  }
  if (lm > 12) lm -= 12;
  if (lm >= 11 && diff < 4) ly -= 1;
  return { day: ld, month: lm, year: ly, leap };
}

const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const MONTHS = ["", "Giêng", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Mười Một", "Chạp"];

export const canChi = (y: number) => `${CAN[(y + 6) % 10]} ${CHI[(y + 8) % 12]}`;

export function lunarText(iso: string) {
  const [y, m, d] = (iso || "").split("-").map(Number);
  if (!y || !m || !d) return "";
  const l = solarToLunar(d, m, y);
  return `Tức ngày ${l.day} tháng ${MONTHS[l.month]}${l.leap ? " nhuận" : ""} năm ${canChi(l.year)}`;
}
