// Isolated Home mockup: local notes/photos only. No production writes or sharing.
import React, { useEffect, useState } from "react";
import { Alert, Image, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import { Feather } from "@expo/vector-icons";
import { MILESTONES } from "@/constants/app";
import { fonts } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";

type Moment = { note: string; photo?: string; isPublic?: boolean };
const key = "design_test_home_milestone_memories_v1";
export default function DesignMilestones({ days, sobrietyDate }: { days: number; sobrietyDate: string }) {
  const c = useColors();
  const [earlier, setEarlier] = useState(false), [upcoming, setUpcoming] = useState(false);
  const [active, setActive] = useState<number | null>(null), [note, setNote] = useState(""), [photo, setPhoto] = useState(""), [isPublic, setIsPublic] = useState(false);
  const [loaded, setLoaded] = useState(false), [saving, setSaving] = useState(false);
  const [moments, setMoments] = useState<Record<number, Moment>>({});
  useEffect(() => { let active = true; void AsyncStorage.getItem(key).then(value => {
    if (!active) return;
    if (value) { const saved = JSON.parse(value); if (!saved || typeof saved !== "object" || Array.isArray(saved)) throw new Error("Invalid memories"); setMoments(saved); }
    setLoaded(true);
  }).catch(() => { if (active) Alert.alert("Memories unavailable", "Your saved memories could not be loaded. Reopen the app before saving."); }); return () => { active = false; }; }, []);
  const start = new Date(`${sobrietyDate}T00:00:00`);
  const atDay = (d: number) => { const date = new Date(start); date.setDate(date.getDate() + d); return date; };
  const milestones = [...MILESTONES.map(m => ({ ...m, date: atDay(m.days) }))];
  // Preserve existing product thresholds; add calendar anniversaries only in this mockup.
  for (let year = 6; year <= Math.max(14, Math.floor(days / 365) + 2); year++) {
    const date = new Date(start); date.setFullYear(start.getFullYear() + year);
    const count = Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) / 86400000);
    milestones.push({ days: count, label: `${year} YEARS`, message: "", date });
  }
  const reached = milestones.filter(m => m.days <= days), latest = reached[reached.length - 1], next = milestones.find(m => m.days > days);
  const displayDate = (d: Date) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const open = (d: number) => { setActive(d); setNote(moments[d]?.note || ""); setPhoto(moments[d]?.photo || ""); setIsPublic(!!moments[d]?.isPublic); };
  const save = async () => {
    if (active === null || !loaded || saving) return;
    if (isPublic && !photo) return Alert.alert("Add a photo", "A public moment needs a photo.");
    const otherPublic = Object.entries(moments).filter(([day, moment]) => Number(day) !== active && moment.isPublic && moment.photo).length;
    if (isPublic && otherPublic >= 3) return Alert.alert("Three public photos", "Make one photo private before sharing another.");
    const updated = { ...moments, [active]: { note: note.trim(), photo, isPublic } };
    setSaving(true);
    try { await AsyncStorage.setItem(key, JSON.stringify(updated)); setMoments(updated); setActive(null); }
    catch { Alert.alert("Preview", "Could not save the local memory."); }
    finally { setSaving(false); }
  };
  const pick = async () => { const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 }); if (!result.canceled && result.assets[0]) {
    try {
      const directory = `${FileSystem.documentDirectory}milestone-photos/`;
      await FileSystem.makeDirectoryAsync(directory, { intermediates: true });
      const destination = `${directory}${Date.now()}.jpg`;
      await FileSystem.copyAsync({ from: result.assets[0].uri, to: destination });
      setPhoto(destination);
    } catch { Alert.alert("Photo not saved", "Choose the photo again to save a local copy."); }
  } };
  const row = (m: typeof milestones[number]) => <Pressable key={m.days} accessibilityRole="button" accessibilityLabel={`${m.label}, ${m.days <= days ? "add or edit memory" : "upcoming"}`} disabled={m.days > days} onPress={() => open(m.days)} style={s.row}><Text style={[s.rowTitle, { color: c.foreground }]}>{m.label}</Text><Text style={[s.date, { color: c.mutedForeground }]}>{displayDate(m.date)}</Text></Pressable>;
  return <View style={[s.section, { borderColor: c.border }]}>
    <Text style={[s.title, { color: c.foreground }]}>YOUR MILESTONES</Text>
    {next ? <View style={s.next}><Text style={[s.kicker, { color: c.mutedForeground }]}>UP NEXT</Text><View style={s.between}><Text style={[s.nextTitle, { color: c.foreground }]}>{next.label}</Text><View><Text style={[s.remaining, { color: c.foreground }]}>{next.days - days} days to go</Text><Text style={[s.date, { color: c.mutedForeground }]}>{next.date.toLocaleDateString("en-US", { month: "long", day: "numeric" })}</Text></View></View><View accessibilityRole="progressbar" accessibilityLabel="Progress toward next milestone" accessibilityValue={{ min: latest?.days || 0, max: next.days, now: days }} style={[s.track, { backgroundColor: c.border }]}><View style={{ height: 3, width: `${Math.max(0, Math.min(100, (days - (latest?.days || 0)) / (next.days - (latest?.days || 0)) * 100))}%`, backgroundColor: c.foreground }}/></View></View> : null}
    {latest ? <View style={[s.card, { backgroundColor: c.foreground }]}><Text style={[s.kicker, { color: c.background }]}>LATEST MILESTONE</Text><Text style={[s.earnedTitle, { color: c.background }]}>{latest.label}</Text><Text style={[s.date, { color: c.background }]}>Reached {displayDate(latest.date)}</Text>{moments[latest.days]?.photo ? <Image source={{ uri: moments[latest.days].photo }} style={s.thumb}/> : null}{moments[latest.days]?.note ? <Text style={[s.note, { color: c.background }]}>{moments[latest.days].note}</Text> : null}<Pressable accessibilityRole="button" onPress={() => open(latest.days)} style={[s.cta, { backgroundColor: c.background }]}><Feather name="image" size={18} color={c.foreground}/><Text style={[s.buttonText, { color: c.foreground }]}>{moments[latest.days] ? "EDIT MEMORY" : "ADD A MEMORY"}</Text></Pressable></View> : null}
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: earlier }} onPress={() => setEarlier(!earlier)} style={[s.disclosure, { borderColor: c.border }]}><Text style={[s.body, { color: c.foreground }]}>Earlier milestones · {Math.max(0, reached.length - 1)}</Text><Feather name={earlier ? "minus" : "plus"} size={18} color={c.foreground}/></Pressable>{earlier ? reached.slice(0, -1).reverse().map(row) : null}
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: upcoming }} onPress={() => setUpcoming(!upcoming)} style={[s.disclosure, { borderColor: c.border }]}><Text style={[s.body, { color: c.foreground }]}>Upcoming milestones</Text><Feather name={upcoming ? "minus" : "plus"} size={18} color={c.foreground}/></Pressable>{upcoming ? milestones.filter(m => m.days > days).map(row) : null}
    <Pressable accessibilityRole="button" onPress={() => Alert.alert("Calendar preview", next ? `${next.label} · ${displayDate(next.date)}\nNo calendar event is created by this mockup.` : "No upcoming milestone.")} style={s.row}><Feather name="calendar" size={16} color={c.foreground}/><Text style={[s.body, { color: c.foreground }]}>Add next milestone to calendar</Text></Pressable>
    <Modal visible={active !== null} transparent animationType="slide" onRequestClose={() => setActive(null)}><View style={s.backdrop}><View style={[s.sheet, { backgroundColor: c.background }]}><View style={s.between}><Text style={[s.title, { color: c.foreground }]}>MILESTONE MEMORY</Text><Pressable accessibilityRole="button" accessibilityLabel="Close memory" onPress={() => setActive(null)} style={s.close}><Feather name="x" size={24} color={c.foreground}/></Pressable></View><Text style={[s.date, { color: c.mutedForeground }]}>Local preview · Nothing is shared with friends</Text>{photo ? <Image source={{ uri: photo }} style={s.thumb}/> : null}<Pressable accessibilityRole="button" onPress={() => { void pick(); }} style={s.row}><Feather name="image" size={18} color={c.foreground}/><Text style={[s.body, { color: c.foreground }]}>{photo ? "Change photo" : "Add photo"}</Text></Pressable><TextInput accessibilityLabel="Memory note" value={note} onChangeText={setNote} maxLength={50} multiline placeholder="What do you want to remember?" placeholderTextColor={c.mutedForeground} style={[s.input, { color: c.foreground, borderColor: c.border }]}/><Text style={[s.date, { color: c.mutedForeground }]}>{note.length}/50</Text><Text style={[s.kicker, { color: c.foreground, marginTop: 14 }]}>WHO CAN SEE THIS PHOTO?</Text><View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}><Pressable accessibilityRole="button" accessibilityLabel="Private photo" accessibilityState={{ selected: !isPublic }} onPress={() => setIsPublic(false)} style={[s.visibilityOption, { borderColor: c.foreground, backgroundColor: !isPublic ? c.foreground : c.background }]}><Text style={[s.buttonText, { color: !isPublic ? c.background : c.foreground }]}>PRIVATE</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Public photo" accessibilityState={{ selected: isPublic }} onPress={() => setIsPublic(true)} style={[s.visibilityOption, { borderColor: c.foreground, backgroundColor: isPublic ? c.foreground : c.background }]}><Text style={[s.buttonText, { color: isPublic ? c.background : c.foreground }]}>PUBLIC</Text></Pressable></View><Text style={[s.date, { color: c.mutedForeground, marginTop: 9 }]}>Public moments can appear in friends’ Lounge. Up to 3 photos. This test saves only on this device.</Text><Pressable accessibilityRole="button" disabled={!loaded || saving} accessibilityState={{ disabled: !loaded || saving }} onPress={() => { void save(); }} style={[s.cta, { backgroundColor: c.foreground }]}><Text style={[s.buttonText, { color: c.background }]}>{saving ? "SAVING…" : "SAVE PREVIEW"}</Text></Pressable></View></View></Modal>
  </View>;
}
const s = StyleSheet.create({
  section: { borderTopWidth: 1, paddingTop: 22, marginTop: 22 }, title: { fontFamily: fonts.display, fontSize: 30 }, kicker: { fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 }, next: { paddingVertical: 20 }, between: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 }, nextTitle: { fontFamily: fonts.display, fontSize: 34 }, remaining: { fontFamily: fonts.bodyBold, fontSize: 13, textAlign: "right" }, date: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18 }, track: { height: 3, marginTop: 14 }, card: { padding: 22 }, earnedTitle: { fontFamily: fonts.display, fontSize: 48, marginTop: 12, marginBottom: 5 }, cta: { minHeight: 48, flexDirection: "row", gap: 9, justifyContent: "center", alignItems: "center", marginTop: 20 }, buttonText: { fontFamily: fonts.black, fontSize: 12, letterSpacing: 0.5 }, disclosure: { minHeight: 54, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1 }, body: { fontFamily: fonts.body, fontSize: 13 }, row: { minHeight: 50, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }, rowTitle: { fontFamily: fonts.display, fontSize: 22 }, note: { fontFamily: fonts.body, fontSize: 14, marginTop: 12 }, thumb: { width: "100%", height: 120, resizeMode: "cover", marginTop: 12 }, backdrop: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "rgba(0,0,0,0.7)" }, sheet: { padding: 20 }, input: { fontFamily: fonts.body, fontSize: 16, borderWidth: 1, minHeight: 92, padding: 12 }, visibilityOption: { flex: 1, minHeight: 48, borderWidth: 1, alignItems: "center", justifyContent: "center" }, close: { width: 44, height: 44, justifyContent: "center", alignItems: "center" }
});
