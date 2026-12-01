import type { CSSProperties } from "react";
import type { Template } from "@/lib/catalog";

export function themeStyle(t: Template): CSSProperties {
  return {
    ["--t-disp" as string]: `${t.disp}, Georgia, serif`,
    ["--t-script" as string]: `${t.script}, ${t.disp}, cursive`,
    ["--t-body" as string]: `${t.body}, system-ui, sans-serif`,
    ["--t-cover" as string]: t.cover,
    ["--t-cover-ink" as string]: t.coverInk,
    ["--t-paper" as string]: t.paper,
    ["--t-ink" as string]: t.ink,
    ["--t-muted" as string]: t.muted,
    ["--t-accent" as string]: t.accent,
    ["--t-on-accent" as string]: t.onAccent,
    ["--t-gold" as string]: t.gold,
    ["--t-line" as string]: t.line,
    ["--t-card" as string]: t.card,
  };
}
