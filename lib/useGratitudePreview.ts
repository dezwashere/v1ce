import { useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { makePreviewGratitude, receivedGratitude, type GratitudeNote } from "./gratitudeCalendar";

export type GratitudeFriend = { id: string; name: string; avatarSeed: string; avatar?: string };

export function useGratitudePreview(ownerId: string, enabled: boolean) {
  const key = `v1ce_gratitude_preview_v1_${ownerId}`;
  const currentKey = useRef(key);
  currentKey.current = key;
  const [notes, setNotes] = useState<GratitudeNote[]>([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const saving = useRef(false);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let active = true;
    setNotes([]); setLoadedKey(""); setError("");
    if (!enabled) { setLoadedKey(key); return; }
    void AsyncStorage.getItem(key).then(async saved => {
      let initial: GratitudeNote[];
      if (saved) {
        const value: unknown = JSON.parse(saved);
        if (!Array.isArray(value) || !value.every(note => note && typeof note.id === "string" && typeof note.senderName === "string" && typeof note.opensAt === "string" && typeof note.body === "string" && typeof note.recipientId === "string" && typeof note.senderId === "string" && typeof note.monthKey === "string" && typeof note.createdAt === "string" && Number.isFinite(Date.parse(note.createdAt)) && Number.isFinite(Date.parse(note.opensAt)))) throw new Error("Invalid preview notes");
        initial = value as GratitudeNote[];
      } else {
        const today = new Date();
        const previousMonth = new Date(today.getFullYear(), today.getMonth() - 1, 15, 12);
        // Explicit sample data, including a friend outside the three pinned.
        initial = [
          makePreviewGratitude("preview-riley", "Riley", ownerId, "Thanks for checking in this week.", today),
          makePreviewGratitude("preview-alex", "Alex", ownerId, "I appreciated your help last month.", previousMonth),
        ];
        await AsyncStorage.setItem(key, JSON.stringify(initial));
      }
      if (active) { setNotes(initial); setLoadedKey(key); }
    }).catch(() => { if (active) setError("Couldn't load this device's preview notes."); });
    return () => { active = false; };
  }, [key, enabled, ownerId]);

  const send = async (friend: GratitudeFriend, body: string, allFriends: readonly GratitudeFriend[]) => {
    if (!enabled) throw new Error("Real gratitude delivery isn't available yet.");
    if (loadedKey !== key || saving.current) throw new Error("Please wait for your jar to finish loading.");
    if (!allFriends.some(candidate => candidate.id === friend.id)) throw new Error("Choose someone from your friends.");
    const item = makePreviewGratitude(ownerId, "You", friend.id, body);
    const next = [...notes, item];
    saving.current = true;
    try {
      await AsyncStorage.setItem(key, JSON.stringify(next));
      if (currentKey.current === key) setNotes(next);
    } finally { saving.current = false; }
  };
  return { ...receivedGratitude(notes, ownerId, now), loading: loadedKey !== key, error, send };
}
