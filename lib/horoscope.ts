export const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
] as const;

export type ZodiacSign = (typeof ZODIAC_SIGNS)[number];

export const ZODIAC_SYMBOLS: Record<ZodiacSign, string> = {
  Aries: "♈\uFE0E", Taurus: "♉\uFE0E", Gemini: "♊\uFE0E", Cancer: "♋\uFE0E",
  Leo: "♌\uFE0E", Virgo: "♍\uFE0E", Libra: "♎\uFE0E", Scorpio: "♏\uFE0E",
  Sagittarius: "♐\uFE0E", Capricorn: "♑\uFE0E", Aquarius: "♒\uFE0E", Pisces: "♓\uFE0E",
};

const SIGN_THEMES: Record<ZodiacSign, string[]> = {
  Aries: ["Move first, then refine.", "Use your energy on the next clear step.", "A direct answer brings relief."],
  Taurus: ["Protect the pace that keeps you steady.", "Choose what feels solid, not merely familiar.", "Small comforts can restore your focus."],
  Gemini: ["A place where ideas take shape.", "Say the thought out loud; it will become clearer.", "Curiosity points toward the useful detail."],
  Cancer: ["Make room for what feels honest.", "A familiar ritual can help you reset.", "Care and boundaries can exist together."],
  Leo: ["Let confidence be quiet and specific.", "Share the warmth without carrying the whole room.", "Your next brave choice can be a small one."],
  Virgo: ["Simplify before you optimize.", "One finished task is enough momentum.", "Notice what is already working."],
  Libra: ["Choose clarity over perfect balance.", "A kind boundary keeps the connection honest.", "Beauty returns when the decision is made."],
  Scorpio: ["Trust the truth beneath the noise.", "Keep what is private, release what is heavy.", "A clean ending creates useful space."],
  Sagittarius: ["Follow the question that opens the day.", "Freedom grows from one kept promise.", "A change of view can change the answer."],
  Capricorn: ["Build only what you can sustain.", "Consistency is doing more than urgency today.", "The next milestone begins with a modest step."],
  Aquarius: ["The unusual idea is worth a second look.", "Connection improves when you explain the why.", "Make space for a better pattern."],
  Pisces: ["Name the feeling before solving it.", "Your intuition needs a quiet minute.", "A gentle choice can still be decisive."],
};

export function dailyHoroscope(sign: ZodiacSign, date = new Date()) {
  const day = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
  const choices = SIGN_THEMES[sign];
  return choices[(day + ZODIAC_SIGNS.indexOf(sign)) % choices.length];
}

export function isZodiacSign(value: unknown): value is ZodiacSign {
  return typeof value === "string" && (ZODIAC_SIGNS as readonly string[]).includes(value);
}
