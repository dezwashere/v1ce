import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { fonts } from "@/constants/typography";
import { GRATITUDE_MAX_LENGTH, type receivedGratitude } from "@/lib/gratitudeCalendar";
import type { GratitudeFriend } from "@/lib/useGratitudePreview";
import FriendAvatar from "./FriendAvatar";

type Summary = ReturnType<typeof receivedGratitude>;
type PreviewState = Summary & { loading: boolean; error: string };

export function GratitudeCard({ jar, preview, onOpen }: { jar: PreviewState; preview: boolean; onOpen: () => void }) {
  const c = useColors();
  return <TouchableOpacity onPress={onOpen} accessibilityRole="button" accessibilityLabel="Open your monthly gratitude jar" style={[s.card, { borderColor: c.border }]}>
    <View style={s.row}><Text style={[s.heading, { color: c.foreground }]}>GRATITUDE</Text></View>
    <Text style={[s.month, { color: c.foreground }]}>{jar.month.label}</Text>
    <Text style={[s.copy, { color: c.mutedForeground }]}>{preview ? `Collecting this month · Opens ${jar.month.opensLabel}` : "Notes from your friends, opened each month."}</Text>
    <View style={[s.row, { marginTop: 14 }]}><Text style={[s.action, { color: c.foreground }]}>YOUR JAR & SEND GRATITUDE</Text><Feather name="arrow-right" size={22} color={c.foreground}/></View>
  </TouchableOpacity>;
}

export function GratitudeContent({ jar, friends, initialRecipient, preview, onClose, onSend }: {
  jar: PreviewState;
  friends: readonly GratitudeFriend[];
  initialRecipient: GratitudeFriend | null;
  preview: boolean;
  onClose: () => void;
  onSend: (friend: GratitudeFriend, body: string) => Promise<void>;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [screen, setScreen] = useState<"jar" | "friends" | "compose" | "saved">(initialRecipient ? "compose" : "jar");
  const [recipient, setRecipient] = useState<GratitudeFriend | null>(initialRecipient);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>("");
  const [monthMenuOpen, setMonthMenuOpen] = useState(false);
  const choose = (friend: GratitudeFriend) => { setRecipient(friend); setBody(""); setError(""); setScreen("compose"); };
  const send = async () => {
    if (!recipient || busy || !body.trim()) return;
    setBusy(true); setError("");
    try { await onSend(recipient, body); setScreen("saved"); }
    catch (e: any) { setError(e?.message || "Couldn't save this preview note."); }
    finally { setBusy(false); }
  };
  const primary = (label: string, onPress: () => void, disabled = false) => <TouchableOpacity accessibilityRole="button" disabled={disabled} onPress={onPress} style={[s.primary, { backgroundColor: c.foreground, opacity: disabled ? .4 : 1 }]}><Text style={[s.primaryText, { color: c.background }]}>{label}</Text></TouchableOpacity>;
  const back = () => {
    if (screen === "compose" && !initialRecipient) { setScreen("friends"); return; }
    if (screen === "friends") { setScreen("jar"); return; }
    onClose();
  };
  return <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.page, { paddingTop: Math.max(30, insets.top + 12), paddingBottom: Math.max(50, insets.bottom + 24) }]}>
      <TouchableOpacity onPress={back} disabled={busy} style={s.back}><Text style={[s.backText, { color: c.foreground }]}>‹ {screen === "jar" ? "LOUNGE" : screen === "friends" ? "YOUR JAR" : "BACK"}</Text></TouchableOpacity>
      {preview ? <Text style={[s.preview, { color: c.mutedForeground }]}>PREVIEW · Saved on this device. Nothing is sent.</Text> : <Text style={[s.preview, { color: c.mutedForeground }]}>Gratitude delivery is being prepared.</Text>}
      {screen === "jar" ? <>
        <Text style={[s.title, { color: c.foreground }]}>YOUR GRATITUDE</Text><Text style={[s.copy, { color: c.mutedForeground }]}>A monthly collection of notes from your friends.</Text>
        <View style={[s.sealed, { borderColor: c.border }]}><Text style={[s.month, { color: c.foreground }]}>{jar.month.label}</Text><Text style={[s.count, { color: c.foreground }]}>{jar.loading ? "Loading…" : "SEALED UNTIL REVEAL"}</Text><Text style={[s.copy, { color: c.mutedForeground }]}>Opens {jar.month.opensLabel}</Text><Text style={[s.copy, { color: c.mutedForeground }]}>This month's notes stay sealed until next month.</Text></View>
        {jar.error ? <Text accessibilityRole="alert" style={[s.copy, { color: c.foreground }]}>{jar.error}</Text> : null}
        {primary("SEND GRATITUDE", () => setScreen("friends"), !preview || jar.loading || !!jar.error)}
        <Text style={[s.section, { color: c.foreground }]}>OPENED COLLECTIONS</Text>
        {jar.opened.length ? <>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Choose opened gratitude month" onPress={() => setMonthMenuOpen(value => !value)} style={[s.monthChip, { borderColor: c.border, marginTop: 12 }]}><Text style={[s.monthChipText, { color: c.foreground }]}>{selectedMonthKey ? new Date(`${selectedMonthKey}-02T12:00:00`).toLocaleDateString("en-US", {month:"long",year:"numeric"}) : "Choose a month"} {monthMenuOpen ? "−" : "⌄"}</Text></TouchableOpacity>
          {monthMenuOpen ? <View style={s.monthMenu}>
            {Array.from(new Map(jar.opened.map(note => [note.monthKey, note])).entries()).map(([monthKey, note]) => <TouchableOpacity key={monthKey} onPress={() => { setSelectedMonthKey(monthKey); setMonthMenuOpen(false); }} style={[s.monthChip, { borderColor: c.border, backgroundColor: selectedMonthKey === monthKey ? c.foreground : c.background }]}><Text style={[s.monthChipText, { color: selectedMonthKey === monthKey ? c.background : c.foreground }]}>{new Date(note.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</Text></TouchableOpacity>)}
          </View> : null}
          {jar.opened.filter(note => !selectedMonthKey || note.monthKey === selectedMonthKey).map((note, index, notes) => <View key={note.id} style={[s.note, { borderColor: c.border }]}>
          {(index === 0 || notes[index - 1].monthKey !== note.monthKey) ? <Text style={[s.noteMonth, { color: c.mutedForeground }]}>{new Date(note.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</Text> : null}
          <Text style={[s.author, { color: c.foreground }]}>{note.senderName}</Text><Text style={[s.noteBody, { color: c.foreground }]}>{note.body}</Text>
          </View>)}
        </> : <Text style={[s.copy, { color: c.mutedForeground }]}>Your first collection will be here when the month ends.</Text>}
      </> : null}
      {screen === "friends" ? <>
        <Text style={[s.title, { color: c.foreground }]}>WHO'S IT FOR?</Text><Text style={[s.copy, { color: c.mutedForeground }]}>Choose anyone from your friends.</Text>
        {friends.length > 8 ? <TextInput accessibilityLabel="Search friends for gratitude" value={search} onChangeText={setSearch} placeholder="Search friends" placeholderTextColor={c.mutedForeground} style={[s.input, { color: c.foreground, borderColor: c.border }]}/> : null}
        {friends.filter(friend => friend.name.toLowerCase().includes(search.toLowerCase())).map(friend => <TouchableOpacity key={friend.id} onPress={() => choose(friend)} style={[s.friend, { borderColor: c.border }]}><FriendAvatar seed={friend.avatarSeed} uri={friend.avatar} size={50}/><Text style={[s.friendName, { color: c.foreground }]}>{friend.name}</Text><Feather name="arrow-right" size={23} color={c.foreground}/></TouchableOpacity>)}
        {!friends.length ? <Text style={[s.copy, { color: c.mutedForeground }]}>Add a friend to start exchanging gratitude.</Text> : null}
      </> : null}
      {screen === "compose" && recipient ? <>
        <View style={s.recipient}><FriendAvatar seed={recipient.avatarSeed} uri={recipient.avatar} size={70}/><Text style={[s.title, { color: c.foreground }]}>FOR {recipient.name.toUpperCase()}</Text></View>
        <Text style={[s.copy, { color: c.mutedForeground }]}>What would you like to thank them for?</Text>
        <TextInput accessibilityLabel={`Gratitude note for ${recipient.name}`} value={body} onChangeText={setBody} multiline maxLength={GRATITUDE_MAX_LENGTH} placeholder="Write your own note…" placeholderTextColor={c.mutedForeground} textAlignVertical="top" editable={!busy} style={[s.input, s.message, { color: c.foreground, borderColor: c.border }]}/>
        <Text style={[s.copy, { color: c.mutedForeground }]}>Or start with:</Text>
        <View style={s.starters}>{["Thanks for checking in.", "Appreciate the help.", "Glad we caught up."].map(text => <TouchableOpacity key={text} disabled={busy} onPress={() => setBody(current => [current.trim(), text].filter(Boolean).join(" ").slice(0, GRATITUDE_MAX_LENGTH))} style={[s.starter, { borderColor: c.border }]}><Text style={[s.starterText, { color: c.foreground }]}>{text}</Text></TouchableOpacity>)}</View>
        <Text style={[s.copy, { color: c.mutedForeground }]}>They can read it when their {jar.month.label.split(" ")[0]} collection opens on {jar.month.opensLabel}.</Text>
        {error ? <Text accessibilityRole="alert" style={[s.copy, { color: c.foreground }]}>{error}</Text> : null}
        {primary(busy ? "SAVING…" : `ADD TO ${recipient.name.toUpperCase()}'S JAR`, () => { void send(); }, busy || jar.loading || !body.trim() || body.trim().length > GRATITUDE_MAX_LENGTH || !preview)}
      </> : null}
      {screen === "saved" && recipient ? <>
        <Feather name="check" size={44} color={c.foreground}/><Text style={[s.title, { color: c.foreground }]}>PREVIEW NOTE SAVED</Text><Text style={[s.copy, { color: c.mutedForeground }]}>Your note for {recipient.name} is saved on this device. Nothing was sent to their account.</Text>
        {primary("DONE", onClose)}<TouchableOpacity style={s.back} onPress={() => { setScreen("friends"); setBody(""); }}><Text style={[s.backText, { color: c.foreground }]}>WRITE ANOTHER</Text></TouchableOpacity>
      </> : null}
    </ScrollView>
  </KeyboardAvoidingView>;
}

const s = StyleSheet.create({
  card: { borderTopWidth: 1, borderBottomWidth: 1, paddingVertical: 22, marginTop: 24 }, row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  heading: { fontFamily: fonts.display, fontSize: 36 }, month: { fontFamily: fonts.bodyBold, fontSize: 18, marginTop: 12 }, copy: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, marginTop: 8 }, action: { fontFamily: fonts.black, fontSize: 11, letterSpacing: 1 },
  page: { paddingHorizontal: 22, paddingTop: 30, paddingBottom: 50 }, back: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", marginBottom: 12 }, backText: { fontFamily: fonts.black, fontSize: 13, letterSpacing: 1 }, preview: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, marginBottom: 22 },
  title: { fontFamily: fonts.display, fontSize: 42, marginTop: 10 }, sealed: { borderWidth: 1, padding: 24, alignItems: "center", marginVertical: 24 }, count: { fontFamily: fonts.display, fontSize: 38, marginTop: 12 }, primary: { minHeight: 50, padding: 14, alignItems: "center", justifyContent: "center", marginTop: 22 }, primaryText: { fontFamily: fonts.black, fontSize: 12, letterSpacing: 1, textAlign: "center" },
  section: { fontFamily: fonts.black, fontSize: 13, letterSpacing: 1, marginTop: 34 }, note: { paddingVertical: 18, borderBottomWidth: 1 }, noteMonth: { fontFamily: fonts.body, fontSize: 12, marginBottom: 14 }, author: { fontFamily: fonts.bodyBold, fontSize: 16 }, noteBody: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, marginTop: 8 },
  monthMenu: { gap: 8, paddingVertical: 12 }, monthChip: { borderWidth: 1, paddingHorizontal: 12, minHeight: 36, justifyContent: "center" }, monthChipText: { fontFamily: fonts.bodyBold, fontSize: 12 },
  friend: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 16, borderBottomWidth: 1 }, friendName: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 16 }, recipient: { gap: 10, marginBottom: 12 }, input: { borderWidth: 1, padding: 14, fontFamily: fonts.body, fontSize: 16, marginTop: 18 }, message: { minHeight: 150 }, starters: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 }, starter: { borderWidth: 1, paddingHorizontal: 12, minHeight: 44, justifyContent: "center" }, starterText: { fontFamily: fonts.body, fontSize: 12 },
});
