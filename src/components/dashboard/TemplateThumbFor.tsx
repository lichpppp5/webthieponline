import { getTemplate } from "@/lib/catalog";
import type { Invitation } from "@/lib/types";
import { Cover } from "@/components/invitation/Cover";
import { themeStyle } from "@/components/invitation/theme";

export function TemplateThumbFor({ inv }: { inv: Invitation }) {
  const t = getTemplate(inv.template);
  return (
    <div className="inv-mini" style={themeStyle(t)}>
      <div className="inv"><Cover c={inv.content} t={t} photo={inv.content.photos[0]} /></div>
    </div>
  );
}
