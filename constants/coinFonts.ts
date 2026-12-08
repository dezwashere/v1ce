// Coin typography only. App UI fonts remain in constants/typography.ts.
export const COIN_FONT_STYLES = {
  roboto: { label: "Roboto", fontFamily: "CoinRobotoBold", fontWeight: "700" as const, letterSpacing: -0.01, premium: false },
  inter: { label: "Inter", fontFamily: "Inter_700Bold", fontWeight: "700" as const, letterSpacing: -0.02, premium: true },
  monospace: { label: "Space Mono", fontFamily: "SpaceMono_700Bold", fontWeight: "700" as const, letterSpacing: -0.03, premium: true },
  redaction_35: { label: "Redaction 35", fontFamily: "CoinRedaction35", fontWeight: "400" as const, letterSpacing: 0.01, premium: true },
  // Preserve the stored key so existing selections carry over to the replacement.
  unifrakturmaguntia: { label: "Grenze Gotisch", fontFamily: "CoinGrenzeGotisch", fontWeight: "400" as const, letterSpacing: 0, premium: true },
  black_ops_one: { label: "Black Ops One", fontFamily: "CoinBlackOpsOne", fontWeight: "400" as const, letterSpacing: 0.01, premium: true },
} as const;

export type CoinFontKey = keyof typeof COIN_FONT_STYLES;
export const DEFAULT_COIN_FONT: CoinFontKey = "roboto";
export const COIN_FONT_KEYS = Object.keys(COIN_FONT_STYLES) as CoinFontKey[];
export const FREE_COIN_FONT_KEYS = COIN_FONT_KEYS.filter(key => !COIN_FONT_STYLES[key].premium);

// Removed/unknown saved styles render as Roboto without rewriting account data.
export function normalizeCoinFont(value?: string | null, isPremium = true): CoinFontKey {
  if (!value || !Object.prototype.hasOwnProperty.call(COIN_FONT_STYLES, value)) return DEFAULT_COIN_FONT;
  const key = value as CoinFontKey;
  return COIN_FONT_STYLES[key].premium && !isPremium ? DEFAULT_COIN_FONT : key;
}

export function coinFontStyle(value?: string | null) {
  return COIN_FONT_STYLES[normalizeCoinFont(value)];
}
