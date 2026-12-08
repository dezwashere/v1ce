import React, { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import { useTimeDisplay } from "@/hooks/useTimeDisplay";
import { formatProgress, TIME_DISPLAY_OPTIONS, type TimeDisplayFormat } from "@/lib/timeDisplay";
import { daysSince } from "@/constants/app";
import { fonts } from "@/constants/typography";
import SobrietyCoin from "@/components/coin/SobrietyCoin";

export default function TimeDisplay() {
  const c = useColors(), router = useRouter(), { profile } = useAuth();
  const { format, saveTimeDisplay } = useTimeDisplay();
  const [draft, setDraft] = useState<TimeDisplayFormat>(format), [saving, setSaving] = useState(false);
  const [edited, setEdited] = useState(false), [saved, setSaved] = useState(false);
  useEffect(() => { if (!edited) setDraft(format); }, [format, edited]);
  const days = daysSince(profile?.sobriety_date);
  const options = { startDate: profile?.sobriety_date || undefined };
  const titles = { auto: "Automatic", days: "Total days", calendar: "Years & months" };
  const save = async () => { setSaving(true); setSaved(false); try { await saveTimeDisplay(draft); setEdited(false); setSaved(true); } catch { Alert.alert("V1CE Test", "Could not save the local preference. Please try again."); } finally { setSaving(false); } };
  return <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={s.page}>
    <Pressable accessibilityRole="button" onPress={() => router.back()} style={s.back}><Feather name="chevron-left" size={20} color={c.foreground}/><Text style={[s.body, { color: c.foreground }]}>BACK</Text></Pressable>
    <Text style={[s.title, { color: c.foreground }]}>MY TIME DISPLAY</Text>
    <View style={s.coin}><SobrietyCoin days={days} timeFormat={draft} sobrietyDate={profile?.sobriety_date || undefined} color={profile?.coin_color || "#FF329F"} numberStyle={profile?.number_style || "roboto"} size={210} displayName={profile?.display_name || ""} showBorder={profile?.coin_show_border ?? true} borderColor={profile?.coin_border_color || undefined} numberColor={profile?.coin_number_color || undefined} motto={profile?.coin_motto} substances={profile?.substances || []}/></View>
    <Text style={[s.body, s.intro, { color: c.mutedForeground }]}>Choose how your progress appears.</Text>
    <View accessibilityRole="radiogroup" accessibilityLabel="My time display">{TIME_DISPLAY_OPTIONS.map(value => <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked: draft === value }} onPress={() => { setEdited(true); setSaved(false); setDraft(value); }} style={[s.row, { borderColor: c.border }]}><Feather name={draft === value ? "check-circle" : "circle"} size={22} color={c.foreground}/><Text style={[s.option, { color: c.foreground }]}>{titles[value]}</Text><Text style={[s.example, { color: c.mutedForeground }]}>{formatProgress(days, value, options)}</Text></Pressable>)}</View>
    <Text style={[s.help, { color: c.mutedForeground }]}>Used on your coin and your shared Lounge profile. Friends widgets always show total days.</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Save time display" accessibilityState={{ disabled: saving, busy: saving }} disabled={saving} onPress={() => { void save(); }} style={[s.save, { backgroundColor: c.foreground, opacity: saving ? 0.5 : 1 }]}><Text style={[s.buttonText, { color: c.background }]}>{saving ? "SAVING…" : "SAVE"}</Text></Pressable>
    {saved ? <Text accessibilityRole="alert" style={[s.saved, { color: c.foreground }]}>SAVED ON THIS DEVICE</Text> : null}
    <Pressable accessibilityRole="button" onPress={() => router.push("/progress-preview?view=lounge")} style={s.link}><Text style={[s.body, { color: c.foreground }]}>Preview my Lounge profile →</Text></Pressable>
    <Text style={[s.help, { color: c.mutedForeground }]}>V1CE Test only · Saved on this device. Your Home day counter stays in days.</Text>
  </ScrollView>;
}
const s = StyleSheet.create({ page: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 42 }, back: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 4 }, title: { fontFamily: fonts.display, fontSize: 40 }, body: { fontFamily: fonts.body, fontSize: 14 }, intro: { marginTop: 12, marginBottom: 18, lineHeight: 21 }, coin: { alignItems: "center", marginTop: 8, marginBottom: 4 }, row: { minHeight: 67, paddingVertical: 12, borderBottomWidth: 1, flexDirection: "row", alignItems: "center", gap: 10 }, option: { fontFamily: fonts.bodyBold, fontSize: 15, flex: 1 }, example: { fontFamily: fonts.body, fontSize: 12, textAlign: "right", maxWidth: "42%" }, help: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, marginVertical: 16 }, save: { minHeight: 52, justifyContent: "center", alignItems: "center" }, saved: { fontFamily: fonts.bodyBold, fontSize: 12, textAlign: "center", marginTop: 12 }, buttonText: { fontFamily: fonts.black, fontSize: 14 }, link: { minHeight: 48, justifyContent: "center" } });
