export const COIN_COLORS = {
  gold: { bg: "#F5D680", border: "#0A0A0A", text: "#0A0A0A", accent: "#C4922E" },
  silver: { bg: "#E0E0E0", border: "#0A0A0A", text: "#0A0A0A", accent: "#909090" },
  bronze: { bg: "#CD7F32", border: "#0A0A0A", text: "#0A0A0A", accent: "#8B4513" },
  rose_gold: { bg: "#E8B4B8", border: "#0A0A0A", text: "#0A0A0A", accent: "#A45A68" },
  midnight: { bg: "#0A0A0A", border: "#FFFFFF", text: "#FFFFFF", accent: "#555555" },
  black: { bg: "#000000", border: "#FFFFFF", text: "#FFFFFF", accent: "#555555" },
  emerald: { bg: "#2E8B57", border: "#0A0A0A", text: "#0A0A0A", accent: "#155E30" },
} as const;

export { COIN_FONT_STYLES as NUMBER_STYLES } from "./coinFonts";
export { normalizeCoinFont as normalizeNumberStyle } from "./coinFonts";

export function resolveCoinColor(value?: string) {
  if (value && value in COIN_COLORS) return COIN_COLORS[value as keyof typeof COIN_COLORS];
  if (value && /^#[0-9A-Fa-f]{6}$/.test(value)) {
    const hex = value.toUpperCase();
    // WCAG relative luminance: choose the text with the stronger contrast.
    const channels = [1, 3, 5].map((index) => {
      const value = parseInt(hex.slice(index, index + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    const contrastWithDark = (luminance + 0.05) / 0.05;
    const contrastWithLight = 1.05 / (luminance + 0.05);
    const text = contrastWithDark >= contrastWithLight ? "#000000" : "#FFFFFF";
    return { bg: hex, border: text, text, accent: text === "#FFFFFF" ? "#888888" : "#777777" };
  }
  return COIN_COLORS.gold;
}
