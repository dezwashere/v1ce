export const GRATITUDE_MAX_LENGTH = 300;

export type GratitudeNote = {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  body: string;
  createdAt: string;
  monthKey: string;
  opensAt: string;
};

// Calendar boundaries, including short months, leap years and year rollover.
// The preview uses the recipient device's calendar. Production must return
// server-authoritative boundaries; a phone clock must never unlock real notes.
export function gratitudeMonth(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const opens = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return {
    key: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}`,
    label: start.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    opensAt: opens.toISOString(),
    opensLabel: opens.toLocaleDateString("en-US", { month: "long", day: "numeric" }),
  };
}

export function receivedGratitude(notes: readonly GratitudeNote[], ownerId: string, now = new Date()) {
  const month = gratitudeMonth(now);
  const received = notes.filter(note => note.recipientId === ownerId);
  return {
    month,
    sealedCount: received.filter(note => note.monthKey === month.key && Date.parse(note.opensAt) > now.getTime()).length,
    // UI receives no sender or body for sealed notes. Local preview storage
    // itself is not a security boundary and never contains real deliveries.
    opened: received.filter(note => Number.isFinite(Date.parse(note.opensAt)) && Date.parse(note.opensAt) <= now.getTime())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  };
}

export function makePreviewGratitude(senderId: string, senderName: string, recipientId: string, body: string, now = new Date()): GratitudeNote {
  const text = body.trim();
  if (!text || text.length > GRATITUDE_MAX_LENGTH) throw new Error("Write a note of 1–300 characters.");
  if (!recipientId || recipientId === senderId) throw new Error("Choose a friend.");
  const month = gratitudeMonth(now);
  return {
    id: `preview-${now.getTime()}-${Math.random().toString(36).slice(2)}`,
    senderId, senderName, recipientId, body: text, createdAt: now.toISOString(),
    monthKey: month.key, opensAt: month.opensAt,
  };
}
