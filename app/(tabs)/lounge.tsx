import { formatCount } from "@/lib/timeDisplay";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert, AppState, Image, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { supabase, TABLES, type FriendConnection, type LoungeChatMessage } from "@/lib/supabase";
import { useColors } from "@/hooks/useColors";
import { fonts } from "@/constants/typography";
import FriendAvatar from "@/components/lounge/FriendAvatar";
import { GratitudeCard, GratitudeContent } from "@/components/lounge/Gratitude";
import { useGratitudePreview, type GratitudeFriend } from "@/lib/useGratitudePreview";
import { LOUNGE_PREVIEW_CHAT, LOUNGE_PREVIEW_ENABLED, LOUNGE_PREVIEW_FRIENDS, LOUNGE_PREVIEW_MOMENTS } from "@/lib/loungePreviewData";
import { dailyHoroscope, isZodiacSign, ZODIAC_SYMBOLS, type ZodiacSign } from "@/lib/horoscope";
import { challengeForDate } from "@/lib/dailyChallenge";
import { refreshWidgetFriendsForUser } from "@/lib/widgetFriendsSync";

type LoungeView = "today" | "friends" | "chat";
type LoungeFriend = {
  id: string; name: string; days: number; avatarSeed: string; avatar?: string;
  birthday: boolean; shape: string; color: string; motto: string; showCoin: boolean; zodiac?: string;
};
type PublicMoment = { id: string; friendId: string; name: string; milestone: string; caption: string; avatarSeed: string; photoUrl: string };

function loungeGreeting(hour = new Date().getHours()) {
  if (hour < 12) return "GOOD MORNING";
  if (hour < 17) return "GOOD AFTERNOON";
  return "GOOD EVENING";
}

const PREVIEW_SELECTION = LOUNGE_PREVIEW_FRIENDS.slice(0, 3).map(friend => friend.id);

export default function Lounge() {
  const router = useRouter();
  const params = useLocalSearchParams<{ view?: string; choose?: string; profile?: string; gratitude?: string }>();
  const colors = useColors();
  const { user, profile } = useAuth();
  const [view, setView] = useState<LoungeView>("today");
  const [friends, setFriends] = useState<FriendConnection[]>([]);
  const [messages, setMessages] = useState<LoungeChatMessage[]>([]);
  const [previewMessages, setPreviewMessages] = useState<any[]>([...LOUNGE_PREVIEW_CHAT]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>(PREVIEW_SELECTION);
  const [draftIds, setDraftIds] = useState<string[]>(PREVIEW_SELECTION);
  const [choosing, setChoosing] = useState(false);
  const [search, setSearch] = useState("");
  const [profileFriend, setProfileFriend] = useState<LoungeFriend | null>(null);
  const [gratitudeOpen, setGratitudeOpen] = useState(false);
  const [gratitudeRecipient, setGratitudeRecipient] = useState<GratitudeFriend | null>(null);
  const gratitude = useGratitudePreview(user?.id || "local-preview", LOUNGE_PREVIEW_ENABLED);
  const [zodiac, setZodiac] = useState<ZodiacSign | "">(isZodiacSign(profile?.zodiac_sign) ? profile.zodiac_sign : "");
  const [localHour, setLocalHour] = useState(() => new Date().getHours());
  const selectionKey = LOUNGE_PREVIEW_ENABLED
    ? "v1ce_widget_friends_preview"
    : `v1ce_widget_friends_${user?.id || "preview"}`;

  const load = useCallback(async () => {
    if (LOUNGE_PREVIEW_ENABLED || !user?.id) return;
    const [{ data: friendData, error: friendError }, { data: messageData, error: messageError }] = await Promise.all([
      supabase.rpc("get_my_friend_connections"), supabase.rpc("get_lounge_messages"),
    ]);
    if (friendError) Alert.alert("V1CE", friendError.message); else setFriends(((friendData || []) as FriendConnection[]).filter(friend => friend.status === "accepted"));
    if (messageError) Alert.alert("V1CE", messageError.message); else {
      setMessages((messageData || []) as LoungeChatMessage[]);
    }
  }, [user?.id]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    const refresh = () => setLocalHour(new Date().getHours());
    const timer = setInterval(refresh, 60_000);
    const subscription = AppState.addEventListener("change", state => { if (state === "active") refresh(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);
  useEffect(() => {
    const requestedView = Array.isArray(params.view) ? params.view[0] : params.view;
    if (requestedView === "today" || requestedView === "friends" || requestedView === "chat") {
      setView(requestedView);
      setChoosing(requestedView === "friends" && params.choose === "1");
    }
  }, [params.choose, params.view]);
  useEffect(() => {
    AsyncStorage.getItem(selectionKey).then(saved => {
      let ids: string[] = [];
      try { const parsed = saved ? JSON.parse(saved) : []; if (Array.isArray(parsed)) ids = parsed.filter((value): value is string => typeof value === "string").slice(0, 3); } catch {}
      const validIds = LOUNGE_PREVIEW_ENABLED
        ? ids.filter(id => LOUNGE_PREVIEW_FRIENDS.some(friend => friend.id === id)).slice(0, 3)
        : ids.slice(0, 3);
      const initial = validIds.length ? validIds : PREVIEW_SELECTION;
      setSelectedIds(initial); setDraftIds(initial);
      if (!saved) void AsyncStorage.setItem(selectionKey, JSON.stringify(initial));
    });
  }, [selectionKey]);
  useEffect(() => {
    let active = true;
    setZodiac(isZodiacSign(profile?.zodiac_sign) ? profile.zodiac_sign : "");
    if (user?.id) void AsyncStorage.getItem(`v1ce_zodiac_${user.id}`).then(value => {
      if (active && value !== null) setZodiac(isZodiacSign(value) ? value : "");
    }).catch(() => {});
    return () => { active = false; };
  }, [profile?.zodiac_sign, user?.id]);
  useEffect(() => {
    if (LOUNGE_PREVIEW_ENABLED || !user?.id) return;
    const channel = supabase.channel("v1ce-lounge").on("postgres_changes", { event: "INSERT", schema: "public", table: TABLES.LoungeChatMessage }, () => void load()).subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [load, user?.id]);

  const friendName = (friend: FriendConnection) => friend.requester_id === user?.id
    ? friend.recipient_name || friend.recipient_email || "Friend"
    : friend.requester_name || friend.requester_email || "Friend";
  const visibleFriends: LoungeFriend[] = useMemo(() => LOUNGE_PREVIEW_ENABLED
    ? LOUNGE_PREVIEW_FRIENDS.map(friend => ({ ...friend }))
    : friends.map(friend => {
      const name = friendName(friend);
      return { id: friend.id, name, days: 1, birthday: false, avatarSeed: name, avatar: (friend.requester_id === user?.id ? friend.recipient_avatar : friend.requester_avatar) || "", shape: "circle", color: "#F5D680", motto: "FREE FROM", showCoin: true };
    }), [friends, user?.id]);
  const validSelected = useMemo(() => selectedIds.filter(id => visibleFriends.some(friend => friend.id === id)).slice(0, 3), [selectedIds, visibleFriends]);
  const loungeFriends = useMemo(() => validSelected.map(id => visibleFriends.find(friend => friend.id === id)).filter(Boolean) as LoungeFriend[], [validSelected, visibleFriends]);
  const filteredFriends = useMemo(() => visibleFriends.filter(friend => friend.name.toLowerCase().includes(search.trim().toLowerCase())), [search, visibleFriends]);
  const moments: readonly PublicMoment[] = LOUNGE_PREVIEW_ENABLED ? LOUNGE_PREVIEW_MOMENTS : [];
  const closeLoungeModal = () => {
    if (gratitudeOpen) { setGratitudeOpen(false); setGratitudeRecipient(null); }
    else setProfileFriend(null);
  };
  useEffect(() => {
    const target = Array.isArray(params.gratitude) ? params.gratitude[0] : params.gratitude;
    if (!target) return;
    const recipient = visibleFriends.find(friend => friend.id === target) || null;
    if (target !== "jar" && !recipient) return;
    setProfileFriend(null); setGratitudeRecipient(recipient); setGratitudeOpen(true);
  }, [params.gratitude, visibleFriends]);
  useEffect(() => {
    const requestedProfile = Array.isArray(params.profile) ? params.profile[0] : params.profile;
    if (!requestedProfile) return;
    setProfileFriend(visibleFriends.find(friend => friend.id === requestedProfile) || null);
  }, [params.profile, visibleFriends]);

  const send = async () => {
    const body = message.trim();
    if (!body || body.length > 500 || sending) return;
    if (LOUNGE_PREVIEW_ENABLED) {
      setPreviewMessages(current => [...current, { id: `preview-${Date.now()}`, name: "You", body, avatarSeed: "MIA", time: "NOW" }]);
      setMessage("");
      return;
    }
    if (!user?.id) return;
    setSending(true);
    try {
      const { error } = await supabase.from(TABLES.LoungeChatMessage).insert({ sender_id: user.id, body });
      if (error) throw error;
      setMessage("");
      await load();
    } catch (error: any) {
      Alert.alert("V1CE", error?.message || "Couldn't send that message.");
    } finally { setSending(false); }
  };
  const toggleDraft = (id: string) => setDraftIds(current => current.includes(id) ? current.filter(value => value !== id) : current.length < 3 ? [...current, id] : current);
  const saveSelection = async () => {
    if (draftIds.length !== 3) return Alert.alert("V1CE", "Choose three friends for your Lounge.");
    await AsyncStorage.setItem(selectionKey, JSON.stringify(draftIds)); setSelectedIds(draftIds); setChoosing(false);
    if (user?.id) void refreshWidgetFriendsForUser(user.id).catch(() => Alert.alert("V1CE", "Your Lounge was saved, but the widget could not refresh yet."));
  };

  return <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={96}>
    <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Text style={[styles.title, { color: colors.foreground }]}>LOUNGE</Text><Text style={[styles.subtitle, { color: colors.mutedForeground }]}>A place to stay connected.</Text>
      {view === "friends" ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Preview my shared profile" onPress={() => router.push("/progress-preview?view=lounge")} style={{minHeight:44,justifyContent:"center"}}><Text style={{fontFamily:fonts.body,fontSize:13,color:colors.foreground,textDecorationLine:"underline"}}>Preview my shared profile →</Text></TouchableOpacity> : null}
      <View style={[styles.tabs, { borderColor: colors.border }]}>{(["today", "friends", "chat"] as const).map(item => <TouchableOpacity key={item} onPress={() => { setView(item); setChoosing(false); }} style={[styles.tab, view === item && { backgroundColor: colors.foreground }]}><Text style={[styles.tabText, { color: view === item ? colors.background : colors.foreground }]}>{item.toUpperCase()}</Text></TouchableOpacity>)}</View>
      {view === "today" ? <TodayView greeting={loungeGreeting(localHour)} zodiac={zodiac} moments={moments} onMoment={moment => setProfileFriend(visibleFriends.find(friend => friend.id === moment.friendId) || null)} gratitude={<GratitudeCard jar={gratitude} preview={LOUNGE_PREVIEW_ENABLED} onOpen={() => { setGratitudeRecipient(null); setGratitudeOpen(true); }}/>} onChooseSign={() => router.push("/profile")} onChallenge={() => router.push("/daily-challenge" as any)} onEgg={() => router.push("/magic-egg" as any)} /> : null}
      {view === "friends" ? choosing ? <ChooseFriends friends={visibleFriends} selected={draftIds} onToggle={toggleDraft} onSave={saveSelection} onCancel={() => { setDraftIds(selectedIds); setChoosing(false); }} /> : <FriendsView friends={filteredFriends} loungeFriends={loungeFriends} selectedIds={validSelected} search={search} setSearch={setSearch} onChange={() => { setDraftIds(selectedIds); setChoosing(true); }} onAdd={() => router.push("/friends")} onProfile={setProfileFriend} allFriends={visibleFriends} moments={moments} /> : null}
      {view === "chat" ? <ChatView loungeFriends={loungeFriends} messages={LOUNGE_PREVIEW_ENABLED ? previewMessages : messages} message={message} setMessage={setMessage} sending={sending} onSend={send} /> : null}
    </ScrollView>
    <Modal visible={!!profileFriend || gratitudeOpen} animationType="slide" onRequestClose={closeLoungeModal}>
      {gratitudeOpen ? <GratitudeContent jar={gratitude} friends={visibleFriends} initialRecipient={gratitudeRecipient} preview={LOUNGE_PREVIEW_ENABLED} onClose={closeLoungeModal} onSend={(friend, body) => gratitude.send(friend, body, visibleFriends)}/> : <FriendProfileContent friend={profileFriend} moments={moments.filter(moment => moment.friendId === profileFriend?.id).slice(0, 3)} onClose={closeLoungeModal} onGratitude={friend => { setGratitudeRecipient(friend); setGratitudeOpen(true); }}/>}
    </Modal>
  </KeyboardAvoidingView>;
}

function TodayView({ greeting, zodiac, moments, onMoment, gratitude, onChooseSign, onChallenge, onEgg }: { greeting: string; zodiac: ZodiacSign | ""; moments: readonly PublicMoment[]; onMoment: (moment: PublicMoment) => void; gratitude: React.ReactNode; onChooseSign: () => void; onChallenge: () => void; onEgg: () => void }) {
  const colors = useColors();
  const challenge = challengeForDate();
  // At most three daily preview moments; stable order changes at local midnight.
  const day = Math.floor(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).getTime() / 86400000);
  const dailyMoments = moments.length ? Array.from({ length: Math.min(3, moments.length) }, (_, i) => moments[(day + i) % moments.length]) : [];
  return <View>
    <Text style={[styles.heroHeading, { color: colors.foreground }]}>{greeting}</Text>
    <View style={[styles.horoscope, { borderBottomColor: colors.border }]}><View style={[styles.signCircle, { borderColor: colors.foreground }]}><Text style={[styles.signGlyph, { color: colors.foreground }]}>{zodiac ? ZODIAC_SYMBOLS[zodiac] : "☆"}</Text></View><View style={{ flex: 1 }}><Text style={[styles.kicker, { color: colors.mutedForeground }]}>{zodiac ? `${zodiac.toUpperCase()} · YOUR HOROSCOPE` : "YOUR HOROSCOPE"}</Text><Text style={[styles.horoscopeText, { color: colors.foreground }]}>{zodiac ? dailyHoroscope(zodiac) : <Text onPress={onChooseSign} accessibilityRole="link">Choose your zodiac sign →</Text>}</Text></View></View>
    <Text style={[styles.sectionTitle, { color: colors.foreground }]}>SHARED MOMENTS</Text>
    <Text style={[styles.challengeClue, { color: colors.mutedForeground }]}>Up to 3 public moments each day.</Text>
    {dailyMoments.length ? dailyMoments.map(moment => <TouchableOpacity key={moment.id} accessibilityRole="button" accessibilityLabel={`Open ${moment.name}'s shared moment`} onPress={() => onMoment(moment)} style={styles.profileMoment}><Image source={{ uri: moment.photoUrl }} style={styles.sharedPreview}/><Text style={[styles.momentName, { color: colors.foreground }]}>{moment.name.toUpperCase()} · {moment.milestone}</Text><Text style={[styles.momentCaption, { color: colors.foreground }]}>{moment.caption}</Text></TouchableOpacity>) : <Text style={[styles.emptyCopy, { color: colors.mutedForeground, marginVertical: 20 }]}>Public moments from friends will appear here.</Text>}
    {gratitude}
    <Text style={[styles.sectionTitle, { color: colors.foreground }]}>TODAY’S ACTIVITIES</Text>
    <View style={[styles.activityCard, { borderColor: colors.border }]}>
      <View style={styles.activityHeading}><Text style={[styles.activityTitle, { color: colors.foreground }]}>DAILY CHALLENGE</Text><TouchableOpacity onPress={onChallenge} style={[styles.play, { backgroundColor: colors.foreground }]}><Text style={[styles.playText, { color: colors.background }]}>PLAY</Text></TouchableOpacity></View>
      <Text style={[styles.kicker, { color: colors.mutedForeground }]}>TODAY’S CLUE</Text><Text style={[styles.horoscopeText, { color: colors.foreground }]}>{challenge.clue}</Text>
      <Text style={[styles.challengeClue, { color: colors.mutedForeground }]}>Your six tries. Your hints.</Text>
    </View>
    <TouchableOpacity onPress={onEgg} style={[styles.activityCard, { borderColor: colors.border }]}><View style={styles.activityHeading}><Text style={[styles.activityTitle, { color: colors.foreground }]}>MAGIC EGG</Text><Feather name="arrow-right" size={26} color={colors.foreground}/></View><Text style={[styles.challengeClue, { color: colors.mutedForeground }]}>Have a question? Give it a gentle shake.</Text></TouchableOpacity>
  </View>;
}

function FriendsView({ friends, loungeFriends, selectedIds, search, setSearch, onChange, onAdd, onProfile, allFriends, moments }: { allFriends: LoungeFriend[]; friends: LoungeFriend[]; loungeFriends: LoungeFriend[]; selectedIds: string[]; search: string; setSearch: (value: string) => void; onChange: () => void; onAdd: () => void; onProfile: (friend: LoungeFriend) => void; moments: readonly PublicMoment[] }) {
  const colors = useColors();
  const [showFriends, setShowFriends] = useState(false);
  return <View><View style={styles.sectionRow}><Text style={[styles.friendsSectionTitle, { color: colors.foreground }]}>IN YOUR LOUNGE</Text><Text style={[styles.countText, { color: colors.foreground }]}>{loungeFriends.length} OF 3</Text><TouchableOpacity onPress={onChange} style={[styles.smallButton, { backgroundColor: colors.foreground }]}><Text style={[styles.smallButtonText, { color: colors.background }]}>CHANGE</Text></TouchableOpacity></View><View style={[styles.loungeFriendRow, { borderBottomColor: colors.border }]}>{loungeFriends.map(friend => <TouchableOpacity key={friend.id} onPress={() => onProfile(friend)} style={styles.loungeFriend}><FriendAvatar seed={friend.avatarSeed} uri={friend.avatar} size={76}/><Text style={[styles.loungeFriendName, { color: colors.foreground }]}>{friend.name}</Text></TouchableOpacity>)}</View>
    <View style={styles.sectionRow}><TouchableOpacity accessibilityRole="button" accessibilityLabel="Expand or collapse all friends" onPress={() => setShowFriends(value => !value)}><Text style={[styles.friendsSectionTitle, { color: colors.foreground }]}>ALL FRIENDS {showFriends ? "−" : "+"}</Text></TouchableOpacity><TouchableOpacity onPress={onAdd} style={[styles.smallButton, { backgroundColor: colors.foreground }]}><Text style={[styles.smallButtonText, { color: colors.background }]}>ADD FRIEND</Text></TouchableOpacity></View>{showFriends ? <><View style={[styles.search, { borderColor: colors.border }]}><Feather name="search" size={21} color={colors.foreground}/><TextInput value={search} onChangeText={setSearch} placeholder="Search friends" placeholderTextColor={colors.mutedForeground} style={[styles.searchInput, { color: colors.foreground }]}/></View>
    {friends.map(friend => <TouchableOpacity key={friend.id} onPress={() => onProfile(friend)} style={[styles.friendListRow, { borderBottomColor: colors.border }]}><FriendAvatar seed={friend.avatarSeed} uri={friend.avatar} size={48}/><View style={{ flex: 1 }}><View style={styles.nameLine}><Text style={[styles.friendListName, { color: colors.foreground }]}>{friend.name}</Text>{selectedIds.includes(friend.id)?<Text style={[styles.inLounge, { color: colors.mutedForeground }]}>IN LOUNGE</Text>:null}</View><Text style={[styles.friendListDays, { color: colors.mutedForeground }]}>{formatCount(friend.days)} days</Text></View><Feather name="arrow-right" size={25} color={colors.foreground}/></TouchableOpacity>)}
    </> : null}</View>;
}

function ChooseFriends({ friends, selected, onToggle, onSave, onCancel }: { friends: LoungeFriend[]; selected: string[]; onToggle: (id: string) => void; onSave: () => void; onCancel: () => void }) {
  const colors = useColors();
  return <View><Text style={[styles.chooseTitle, { color: colors.foreground }]}>CHOOSE YOUR 3</Text><Text style={[styles.chooseSub, { color: colors.mutedForeground }]}>These friends appear in your Lounge.</Text><Text style={[styles.chooseCount, { color: colors.foreground }]}>{selected.length} OF 3 SELECTED</Text>{friends.map(friend => { const index = selected.indexOf(friend.id); const checked = index >= 0; return <TouchableOpacity key={friend.id} onPress={() => onToggle(friend.id)} style={[styles.chooseRow, { borderColor: checked ? colors.foreground : colors.border }]}><FriendAvatar seed={friend.avatarSeed} uri={friend.avatar} size={58}/><View style={{ flex: 1 }}><Text style={[styles.chooseName, { color: colors.foreground }]}>{friend.name}</Text><Text numberOfLines={1} style={[styles.chooseStatus, { color: colors.mutedForeground }]}>{formatCount(friend.days)} days</Text></View><View style={[styles.check, { borderColor: colors.foreground, backgroundColor: checked ? colors.foreground : "transparent" }]}>{checked?<Text style={[styles.checkText, { color: colors.background }]}>✓</Text>:null}</View>{checked?<Text style={[styles.order, { color: colors.foreground }]}>{index + 1}</Text>:null}</TouchableOpacity>; })}<TouchableOpacity onPress={onSave} style={[styles.saveFriends, { backgroundColor: colors.foreground, opacity: selected.length === 3 ? 1 : .45 }]}><Text style={[styles.saveFriendsText, { color: colors.background }]}>SAVE 3 FRIENDS</Text></TouchableOpacity><TouchableOpacity onPress={onCancel} style={styles.cancel}><Text style={[styles.cancelText, { color: colors.foreground }]}>CANCEL</Text></TouchableOpacity></View>;
}

function ChatView({ loungeFriends, messages, message, setMessage, sending, onSend }: {
  loungeFriends: LoungeFriend[]; messages: readonly any[]; message: string; setMessage: (value: string) => void;
  sending: boolean; onSend: () => void;
}) {
  const colors = useColors();
  const canSend = !!message.trim() && message.trim().length <= 500;
  return <View>
    <Text style={[styles.chatTitle, { color: colors.foreground }]}>LOUNGE CHAT</Text>
    <View style={styles.chatPeople}>{loungeFriends.map(friend => <FriendAvatar key={friend.id} seed={friend.avatarSeed} uri={friend.avatar} size={44}/>)}<Text style={[styles.chatCount, { color: colors.mutedForeground }]}>Pinned here · accepted friends can participate</Text></View>
    <View style={styles.todayRule}><View style={[styles.ruleLine, { backgroundColor: colors.border }]}/><Text style={[styles.todayLabel, { color: colors.foreground }]}>TODAY</Text><View style={[styles.ruleLine, { backgroundColor: colors.border }]}/></View>
    {messages.map(messageItem => <View key={messageItem.id} style={styles.chatMessage}>
      <FriendAvatar seed={messageItem.avatarSeed || messageItem.display_name || messageItem.sender_name || "F"} uri={messageItem.avatar_url || ""} size={42}/>
      <View style={{ flex: 1 }}>
        <View style={styles.chatNameLine}><Text style={[styles.chatName, { color: colors.foreground }]}>{messageItem.sender_id ? messageItem.display_name || messageItem.sender_name || "Friend" : messageItem.name}</Text><Text style={[styles.chatTime, { color: colors.mutedForeground }]}>{messageItem.time || ""}</Text></View>
        {messageItem.body || messageItem.message ? <Text style={[styles.chatBody, { color: colors.foreground }]}>{messageItem.body || messageItem.message}</Text> : null}
      </View>
    </View>)}
    <View style={[styles.composer, { borderTopColor: colors.border }]}>
      <TextInput value={message} onChangeText={setMessage} maxLength={500} placeholder="Say something..." placeholderTextColor={colors.mutedForeground} style={[styles.chatInput, { borderColor: colors.border, color: colors.foreground }]}/>
      <TouchableOpacity disabled={sending || !canSend} onPress={onSend} style={[styles.send, { backgroundColor: colors.foreground, opacity: sending || !canSend ? .4 : 1 }]}><Text style={[styles.sendText, { color: colors.background }]}>{sending ? "SENDING" : "SEND"}</Text></TouchableOpacity>
    </View>
  </View>;
}

function FriendProfileContent({ friend, moments, onClose, onGratitude }: { friend: LoungeFriend | null; moments: readonly PublicMoment[]; onClose: () => void; onGratitude: (friend: LoungeFriend) => void }) {
  const colors = useColors();
  return <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.profilePage}><TouchableOpacity onPress={onClose} style={styles.back}><Text style={[styles.backText, { color: colors.foreground }]}>‹ FRIENDS</Text></TouchableOpacity>{friend?<><View style={styles.profileHero}><FriendAvatar seed={friend.avatarSeed} uri={friend.avatar} size={112}/><Text style={[styles.profileName, { color: colors.foreground }]}>{friend.name}</Text><Text style={[styles.profileDays, { color: colors.mutedForeground }]}>{formatCount(friend.days)} days</Text>{friend.zodiac?<Text style={[styles.profileZodiac, { color: colors.foreground }]}>{friend.zodiac.toUpperCase()}</Text>:null}</View><TouchableOpacity onPress={() => onGratitude(friend)} style={[styles.saveFriends, { backgroundColor: colors.foreground }]}><Text style={[styles.saveFriendsText, { color: colors.background }]}>SEND GRATITUDE</Text></TouchableOpacity><View style={[styles.profileRule, { backgroundColor: colors.border }]}/><Text style={[styles.friendsSectionTitle, { color: colors.foreground }]}>SHARED MOMENTS</Text>{moments.length?moments.map(moment=><View key={moment.id} style={styles.profileMoment}><Image source={{ uri: moment.photoUrl }} style={styles.profilePhoto}/><Text style={[styles.momentName, { color: colors.foreground }]}>{moment.milestone}</Text><Text style={[styles.momentCaption, { color: colors.foreground }]}>“{moment.caption}”</Text></View>):<Text style={[styles.emptyCopy, { color: colors.mutedForeground }]}>No public moments yet.</Text>}</>:null}</ScrollView>;
}

const styles = StyleSheet.create({
  activityCard: { borderWidth: 1, padding: 16, marginTop: 12, gap: 10 }, activityHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }, activityTitle: { fontFamily: fonts.display, fontSize: 30, flex: 1 },
  page: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 50 }, title: { fontFamily: fonts.display, fontSize: 64, lineHeight: 70 }, subtitle: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22, marginTop: -3 },
  tabs: { borderWidth: 1, borderRadius: 28, flexDirection: "row", overflow: "hidden", marginTop: 22, marginBottom: 24 }, tab: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center" }, tabText: { fontFamily: fonts.black, fontSize: 13, letterSpacing: .5 },
  heroHeading: { fontFamily: fonts.display, fontSize: 40, lineHeight: 46 }, horoscope: { flexDirection: "row", gap: 14, alignItems: "center", borderBottomWidth: 1, paddingVertical: 18 }, signCircle: { width: 52, height: 52, borderRadius: 26, borderWidth: 1, alignItems: "center", justifyContent: "center" }, signGlyph: { fontFamily: fonts.black, fontSize: 18 }, kicker: { fontFamily: fonts.black, fontSize: 11, letterSpacing: 1.5 }, horoscopeText: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22, marginTop: 5 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 35, lineHeight: 41, marginTop: 22 }, momentImage: { width: "100%", height: 230, marginTop: 8 }, momentMeta: { flexDirection: "row", gap: 11, alignItems: "center", paddingVertical: 12 }, momentName: { fontFamily: fonts.black, fontSize: 14, letterSpacing: .5 }, momentCaption: { fontFamily: fonts.body, fontSize: 15, marginTop: 4 }, emptyMoment: { borderWidth: 1, minHeight: 130, alignItems: "center", justifyContent: "center", padding: 24, marginTop: 8 }, emptyCopy: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, textAlign: "center" },
  challengeCard: { borderTopWidth: 1, borderBottomWidth: 1, paddingVertical: 18, marginTop: 14, flexDirection: "row", alignItems: "center", gap: 12 }, avatarStack: { flexDirection: "row", gap: -8, marginTop: 8 }, challengeCopy: { flex: 1 }, challengeClue: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, marginTop: 4 }, play: { minWidth: 76, minHeight: 50, alignItems: "center", justifyContent: "center" }, playText: { fontFamily: fonts.black, fontSize: 17 }, eggRow: { minHeight: 85, borderBottomWidth: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, eggRowText: { fontFamily: fonts.display, fontSize: 34 },
  sectionRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 }, friendsSectionTitle: { fontFamily: fonts.display, fontSize: 35, lineHeight: 42 }, countText: { fontFamily: fonts.black, fontSize: 12, marginLeft: "auto" }, smallButton: { minHeight: 44, paddingHorizontal: 18, alignItems: "center", justifyContent: "center" }, smallButtonText: { fontFamily: fonts.black, fontSize: 12, letterSpacing: .5 }, loungeFriendRow: { flexDirection: "row", justifyContent: "space-around", borderBottomWidth: 1, paddingVertical: 18, marginBottom: 18 }, loungeFriend: { alignItems: "center", gap: 7 }, loungeFriendName: { fontFamily: fonts.black, fontSize: 13 }, search: { borderWidth: 1, minHeight: 50, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 12, marginTop: 12 }, searchInput: { flex: 1, fontFamily: fonts.body, fontSize: 15 }, friendListRow: { borderBottomWidth: 1, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11 }, nameLine: { flexDirection: "row", alignItems: "center", gap: 12 }, friendListName: { fontFamily: fonts.black, fontSize: 17 }, friendListDays: { fontFamily: fonts.body, fontSize: 13, marginTop: 2 }, inLounge: { fontFamily: fonts.black, fontSize: 8, letterSpacing: 1 }, sharedHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 22 }, seeAll: { fontFamily: fonts.black, fontSize: 11 }, sharedPreview: { width: "100%", height: 125, marginTop: 8 },
  chooseTitle: { fontFamily: fonts.display, fontSize: 45, lineHeight: 52 }, chooseSub: { fontFamily: fonts.body, fontSize: 16, marginTop: 3 }, chooseCount: { fontFamily: fonts.black, fontSize: 13, letterSpacing: 1, marginVertical: 16 }, chooseRow: { minHeight: 91, borderWidth: 1, flexDirection: "row", alignItems: "center", gap: 12, padding: 10, marginBottom: 8 }, chooseName: { fontFamily: fonts.black, fontSize: 17 }, chooseStatus: { fontFamily: fonts.body, fontSize: 12, marginTop: 3 }, check: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, alignItems: "center", justifyContent: "center" }, checkText: { fontFamily: fonts.black, fontSize: 20 }, order: { width: 16, fontFamily: fonts.black, fontSize: 13, textAlign: "center" }, saveFriends: { minHeight: 58, alignItems: "center", justifyContent: "center", marginTop: 12 }, saveFriendsText: { fontFamily: fonts.black, fontSize: 16 }, cancel: { alignSelf: "center", padding: 16 }, cancelText: { fontFamily: fonts.black, fontSize: 13, textDecorationLine: "underline" },
  chatTitle: { fontFamily: fonts.display, fontSize: 45 }, chatPeople: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 }, chatCount: { fontFamily: fonts.body, fontSize: 14, marginLeft: 8 }, todayRule: { flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 18 }, ruleLine: { height: 1, flex: 1 }, todayLabel: { fontFamily: fonts.black, fontSize: 11, letterSpacing: 1 }, chatMessage: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 18 }, chatNameLine: { flexDirection: "row", alignItems: "center", gap: 8 }, chatName: { fontFamily: fonts.black, fontSize: 15 }, chatTime: { fontFamily: fonts.body, fontSize: 11 }, chatBody: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, marginTop: 3 }, composer: { borderTopWidth: 1, paddingTop: 14, flexDirection: "row", gap: 8, alignItems: "center" }, chatInput: { flex: 1, minHeight: 48, borderWidth: 1, borderRadius: 24, paddingHorizontal: 15, fontFamily: fonts.body }, send: { minWidth: 72, minHeight: 48, alignItems: "center", justifyContent: "center" }, sendText: { fontFamily: fonts.black, fontSize: 12 },
  profilePage: { paddingHorizontal: 22, paddingTop: 30, paddingBottom: 50 }, back: { alignSelf: "flex-start", paddingVertical: 8 }, backText: { fontFamily: fonts.black, fontSize: 14, letterSpacing: 1 }, profileHero: { alignItems: "center", marginTop: 20 }, profileName: { fontFamily: fonts.display, fontSize: 48, marginTop: 10 }, profileDays: { fontFamily: fonts.body, fontSize: 16 }, profileZodiac: { fontFamily: fonts.black, fontSize: 11, letterSpacing: 1.5, marginTop: 8 }, profileRule: { height: 1, marginVertical: 24 }, profileMoment: { marginTop: 14, marginBottom: 16 }, profilePhoto: { width: "100%", height: 230, marginBottom: 10 },
});
