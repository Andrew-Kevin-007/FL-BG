import type { Institution } from "@/lib/content/site";

/** A fabric-like stripe in an institution's two uniform colours. Crests are never shown. */
export function swatch([a, b]: Institution["colours"]): string {
  return `repeating-linear-gradient(135deg, ${a} 0 14px, ${b} 14px 18px, ${a} 18px 32px)`;
}
