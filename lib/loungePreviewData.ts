// Enable the local design fixture only when explicitly requested. Staging defaults to real auth and backend data.
export const LOUNGE_PREVIEW_ENABLED = process.env.EXPO_PUBLIC_DESIGN_PREVIEW === "true";

export const LOUNGE_PREVIEW_FRIENDS = [
  { id: "preview-mia", name: "Mia", days: 327, birthday: true, avatarSeed: "JORDAN", shape: "circle", color: "#F5D680", motto: "KEEP GOING", showCoin: true, zodiac: "Gemini" },
  { id: "preview-jordan", name: "Jordan", days: 118, birthday: true, avatarSeed: "MIA", shape: "hexagon", color: "#E8B4B8", motto: "JUST FOR TODAY", showCoin: true, zodiac: "Leo" },
  { id: "preview-sam", name: "Sam", days: 42, birthday: false, avatarSeed: "LEAF", shape: "shield", color: "#2E8B57", motto: "NOT TODAY", showCoin: true, zodiac: "Capricorn" },
  { id: "preview-alex", name: "Alex", days: 290, birthday: false, avatarSeed: "PINK", shape: "circle", color: "#7256D8", motto: "STAY CLOSE", showCoin: true, zodiac: "Pisces" },
  { id: "preview-riley", name: "Riley", days: 75, birthday: false, avatarSeed: "CROSS", shape: "circle", color: "#F04432", motto: "KEEP MOVING", showCoin: true, zodiac: "Aries" },
  { id: "preview-taylor", name: "Taylor", days: 203, birthday: false, avatarSeed: "TAYLOR", shape: "circle", color: "#18C6C9", motto: "ONE MORE DAY", showCoin: true, zodiac: "Libra" },
] as const;

export const LOUNGE_PREVIEW_MOMENTS = [
  { id: "moment-mia-sunrise", friendId: "preview-mia", name: "Mia", milestone: "1 YEAR", caption: "I kept choosing tomorrow.", avatarSeed: "JORDAN", photoUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=88" },
  { id: "moment-mia-coffee", friendId: "preview-mia", name: "Mia", milestone: "300 DAYS", caption: "A quiet morning I remember clearly.", avatarSeed: "JORDAN", photoUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=88" },
  { id: "moment-mia-city", friendId: "preview-mia", name: "Mia", milestone: "6 MONTHS", caption: "I walked home feeling like myself.", avatarSeed: "JORDAN", photoUrl: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1400&q=88" },
  { id: "moment-jordan-trail", friendId: "preview-jordan", name: "Jordan", milestone: "100 DAYS", caption: "The view changed when I did.", avatarSeed: "MIA", photoUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=88" },
  { id: "moment-sam-water", friendId: "preview-sam", name: "Sam", milestone: "30 DAYS", caption: "One quiet morning at a time.", avatarSeed: "LEAF", photoUrl: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1400&q=88" },
] as const;

export const LOUNGE_PREVIEW_CHAT = [
  { id: "preview-chat-jordan", name: "Jordan", body: "Morning check-in. How is everybody doing?", avatarSeed: "MIA", time: "8:12 AM" },
  { id: "preview-chat-mia", name: "Mia", body: "Better today. I got outside before work.", avatarSeed: "JORDAN", time: "8:24 AM" },
  { id: "preview-chat-sam", name: "Sam", body: "Proud of you. One day at a time.", avatarSeed: "LEAF", time: "8:28 AM" },
];
