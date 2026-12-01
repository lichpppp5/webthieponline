import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
      <p className="eyebrow">Lỗi 404</p>
      <h1 className="font-display text-4xl font-bold">Không tìm thấy trang</h1>
      <p className="muted max-w-md">Đường link có thể đã bị đổi hoặc thiệp chưa được phát hành.</p>
      <Link href="/" className="btn btn-primary">Về trang chủ</Link>
    </main>
  );
}
