export type DailyChallenge = { word: string; clue: string; hints: [string, string] };
export type TileState = "exact" | "present" | "absent" | "empty";

export function scoreGuess(guess: string, answer: string): TileState[] {
  const states: TileState[] = Array.from({ length: answer.length }, (_, index) => !guess[index] ? "empty" : guess[index] === answer[index] ? "exact" : "absent");
  const remaining: Record<string, number> = {};
  [...answer].forEach((letter, index) => {
    if (states[index] !== "exact") remaining[letter] = (remaining[letter] || 0) + 1;
  });
  [...guess].slice(0, answer.length).forEach((letter, index) => {
    if (states[index] === "exact" || !remaining[letter]) return;
    states[index] = "present";
    remaining[letter] -= 1;
  });
  return states;
}

const CHALLENGES: DailyChallenge[] = [
  { word: "STEP", clue: "A small move that still takes you forward.", hints: ["It can begin a journey.", "It ends with P."] },
  { word: "GLOW", clue: "A light that can come from within.", hints: ["It can be seen or felt.", "It begins with G."] },
  { word: "BOND", clue: "Built slowly and shown consistently.", hints: ["It connects people.", "It ends with D."] },
  { word: "ANEW", clue: "A clean chance to try differently.", hints: ["It means starting again.", "It begins with A."] },
  { word: "BOLD", clue: "Not fearless—willing to continue anyway.", hints: ["It describes a brave choice.", "It begins with B."] },
  { word: "ROOM", clue: "Sometimes what you need before an answer.", hints: ["It can be physical or emotional.", "It ends with M."] },
  { word: "CALM", clue: "Steady, even when things feel loud.", hints: ["It can describe a feeling.", "It begins with C."] },
];

export function utcDayNumber(date = new Date()) {
  return Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
}

export function challengeForDate(date = new Date()) {
  return CHALLENGES[utcDayNumber(date) % CHALLENGES.length];
}

export function hoursIntoUtcDay(date = new Date()) {
  return date.getUTCHours() + date.getUTCMinutes() / 60;
}

export function timeUntilNextUtcDay(date = new Date()) {
  const next = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1);
  const remaining = Math.max(0, next - date.getTime());
  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  return `${hours}H ${minutes.toString().padStart(2, "0")}M`;
}
