"use client";
import { useMemo } from "react";
import { defaultContent, samplePhotosFor } from "@/lib/catalog";
import { useSettings } from "@/lib/useSettings";
import { InvitationView } from "./InvitationView";

/** Thiệp mẫu đầy đủ, kèm ảnh minh hoạ mà quản trị đã tải lên cho loại thiệp này (ảnh bìa + album). */
export function SamplePreview({ templateId }: { templateId: string }) {
  const settings = useSettings();
  const content = useMemo(() => ({ ...defaultContent(templateId), photos: samplePhotosFor(templateId, settings) }), [templateId, settings]);
  return <InvitationView content={content} templateId={templateId} mode="sample" showBrand={false} />;
}
