import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import { useTimeDisplay } from "@/hooks/useTimeDisplay";
import { formatProgress } from "@/lib/timeDisplay";
import { daysSince } from "@/constants/app";
import { fonts } from "@/constants/typography";
import FriendAvatar from "@/components/lounge/FriendAvatar";
import SobrietyCoin from "@/components/coin/SobrietyCoin";

export default function ProgressPreview() {
  const c = useColors(), router = useRouter(), params = useLocalSearchParams<{ view?: string }>();
  const { profile } = useAuth(), { format } = useTimeDisplay();
  const widget = params.view === "widget", days = daysSince(profile?.sobriety_date);
  const name = profile?.display_name || "You";
  const entries = [{ name, days, seed: profile?.default_avatar_seed || "MIA", uri: profile?.avatar_url || undefined }, { name: "Mia", days: 428, seed: "JORDAN", uri: undefined }, { name: "Sam", days: 90, seed: "SAM", uri: undefined }];
  return <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={s.page}>
    <Pressable accessibilityRole="button" onPress={() => router.back()} style={s.link}><Text style={[s.body, { color: c.foreground }]}>‹ BACK</Text></Pressable>
    <Text style={[s.title, { color: c.foreground }]}>{widget ? "FRIENDS WIDGET" : "LOUNGE PROFILE"}</Text>
    <Text style={[s.help, { color: c.mutedForeground }]}>{widget ? "Example of your progress on someone else’s widget. In-app preview only." : "Local preview of how a friend would see your time. No profile is published."}</Text>
    {widget ? <View accessibilityLabel="Large Friends widget preview" style={s.widget}>
      <View style={{ alignItems: "center" }}><SobrietyCoin days={730} timeFormat="auto" displayName="JORDAN" color="#FF329F" numberStyle="roboto" size={180}/></View>
      <View style={s.friends}>{entries.map((friend, index) => <View key={index} style={s.friend}><FriendAvatar seed={friend.seed} uri={friend.uri} size={52}/><Text numberOfLines={2} style={s.friendName}>{friend.name}</Text><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={s.friendDays}>{formatProgress(friend.days, "days")}</Text></View>)}</View>
    </View> : <View style={s.profile}>
      <FriendAvatar seed={profile?.default_avatar_seed || "MIA"} uri={profile?.avatar_url || undefined} size={100}/>
      <Text style={[s.name, { color: c.foreground }]}>{name}</Text>
      <Text accessibilityLabel="Shared progress" style={[s.progress, { color: c.foreground }]}>{formatProgress(days, format, { startDate: profile?.sobriety_date || undefined })}</Text>
      {profile?.zodiac_sign ? <Text style={[s.body, { color: c.mutedForeground }]}>{profile.zodiac_sign.toUpperCase()}</Text> : null}
      <View style={[s.rule, { borderColor: c.border }]}><Text style={[s.section, { color: c.foreground }]}>SHARED MOMENTS</Text><Text style={[s.help, { color: c.mutedForeground }]}>Your existing public moments belong here. This preview does not publish photos.</Text></View>
    </View>}
    <Pressable accessibilityRole="button" onPress={() => router.push("/time-display")} style={s.link}><Text style={[s.body, { color: c.foreground, textDecorationLine: "underline" }]}>Change my time display</Text></Pressable>
    <Pressable accessibilityRole="button" onPress={() => router.replace(widget ? "/progress-preview?view=lounge" : "/progress-preview?view=widget")} style={s.link}><Text style={[s.body, { color: c.foreground, textDecorationLine: "underline" }]}>{widget ? "See Lounge profile preview" : "See Friends widget preview"}</Text></Pressable>
    <Text style={[s.help, { color: c.mutedForeground }]}>Friends widgets use total days for everyone. No start dates or live clock values are displayed. Example friend data only; your installed widget is unchanged.</Text>
  </ScrollView>;
}
const s = StyleSheet.create({ page: { padding: 20, paddingBottom: 40 }, title: { fontFamily: fonts.display, fontSize: 38 }, body: { fontFamily: fonts.body, fontSize: 14 }, help: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, marginVertical: 14 }, link: { minHeight: 48, justifyContent: "center" }, profile: { alignItems: "center", paddingVertical: 16 }, name: { fontFamily: fonts.display, fontSize: 35, marginTop: 14 }, progress: { fontFamily: fonts.bodyBold, fontSize: 23, marginVertical: 14, textAlign: "center" }, rule: { width: "100%", borderTopWidth: 1, marginTop: 26, paddingTop: 20 }, section: { fontFamily: fonts.display, fontSize: 28 }, widget: { width: "100%", maxWidth: 338, aspectRatio: 338 / 354, alignSelf: "center", backgroundColor: "#000", borderRadius: 26, padding: 15, justifyContent: "space-between" }, friends: { flexDirection: "row", gap: 6 }, friend: { flex: 1, alignItems: "center", gap: 4 }, friendName: { color: "#fff", fontFamily: fonts.bodyBold, fontSize: 11, textAlign: "center" }, friendDays: { color: "#fff", fontFamily: fonts.body, fontSize: 11 } });
