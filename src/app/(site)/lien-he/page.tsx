import type { Metadata } from "next";
import { ContactForm } from "@/components/site/ContactForm";
import { ContactList } from "@/components/site/SiteInfo";

export const metadata: Metadata = { title: "Liên hệ" };

export default function Page() {
  return (
    <div className="container-x grid gap-12 py-12 md:grid-cols-[1fr_1.2fr]">
      <div>
        <p className="eyebrow">Liên hệ</p>
        <h1 className="font-display mt-2 text-4xl font-bold">Chúng tôi luôn sẵn lòng giúp</h1>
        <p className="muted mt-3 max-w-md">Cần làm thiệp trọn gói, hỏi về gói Cao cấp hay gặp lỗi khi soạn thiệp? Gửi tin nhắn, chúng tôi trả lời trong ngày làm việc.</p>
        <ContactList />
      </div>
      <ContactForm />
    </div>
  );
}
