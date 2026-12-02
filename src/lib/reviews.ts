import type { NewReview } from "./types";

/** Kiểm tra đánh giá / góp ý trước khi gửi (máy chủ Supabase cũng kiểm tra lại). Trả lỗi tiếng Việt, hoặc "" nếu hợp lệ. */
export function reviewError(r: NewReview, signedIn: boolean): string {
  const name = r.name.trim();
  if (!signedIn && !name) return "Hãy nhập tên của bạn (bắt buộc khi chưa đăng nhập).";
  if (name.length > 60) return "Tên tối đa 60 ký tự.";
  const msg = r.message.trim();
  if (msg.length < 3) return "Hãy viết vài chữ cho đánh giá / góp ý.";
  if (msg.length > 1000) return "Nội dung tối đa 1000 ký tự.";
  if (r.kind === "review" && !(r.rating && r.rating >= 1 && r.rating <= 5)) return "Hãy chọn số sao (1–5).";
  return "";
}

/** Tên hiển thị: thành viên bỏ trống tên thì hiện "Thành viên" (không lộ email). */
export const reviewName = (name: string) => name.trim() || "Thành viên";
