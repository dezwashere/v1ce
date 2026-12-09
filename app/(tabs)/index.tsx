import { formatCount } from "@/lib/timeDisplay";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, AppState, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { useCoinContext } from "@/context/CoinContext";
import { useColors } from "@/hooks/useColors";
import { supabase, TABLES } from "@/lib/supabase";
import { daysSince, MILESTONES } from "@/constants/app";
import { fonts } from "@/constants/typography";
import { LOUNGE_PREVIEW_FRIENDS } from "@/lib/loungePreviewData";
import { refreshWidgetFriendsForUser } from "@/lib/widgetFriendsSync";
import SobrietyCoin from "@/components/coin/SobrietyCoin";
import FriendAvatar from "@/components/lounge/FriendAvatar";
import RotatingLabel from "@/components/home/RotatingLabel";
import SobrietyCounter from "@/components/home/SobrietyCounter";
import SubstanceChecklist from "@/components/home/SubstanceChecklist";
import DesignMilestones from "@/components/home/DesignMilestones";
import MilestoneCalendarExport from "@/components/home/MilestoneCalendarExport";
import CalendarField from "@/components/onboarding/CalendarField";

// This screen exists only in the separately installed local Design Test app.
export default function Home() {
  const { profile, setProfile, user } = useAuth();
  const { updateCoinData } = useCoinContext();
  const colors = useColors();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [substances, setSubstances] = useState<string[]>(profile?.substances || []);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [dateEditorOpen, setDateEditorOpen] = useState(false);
  const [expandedCoin, setExpandedCoin] = useState(false);
  const [editingDay, setEditingDay] = useState(false);
  const [day, setDay] = useState("Steady, one day at a time.");
  const [draftDay, setDraftDay] = useState(day);
  const [selectedIds, setSelectedIds] = useState<string[]>(LOUNGE_PREVIEW_FRIENDS.slice(0,3).map(friend=>friend.id));
  const sobrietyDate = profile?.sobriety_date || "2013-11-24"; // Isolated profile date; no production account write.
  const saveRevision = useRef(0);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const [calendarDay, setCalendarDay] = useState(() => new Date().toDateString());
  useEffect(() => {
    const refreshDay = () => setCalendarDay(new Date().toDateString());
    const timer = setInterval(refreshDay, 30_000);
    const subscription = AppState.addEventListener("change", state => { if (state === "active") refreshDay(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);
  useFocusEffect(useCallback(() => { setCalendarDay(new Date().toDateString()); }, []));
  const days = useMemo(() => daysSince(sobrietyDate), [sobrietyDate, calendarDay]);
  const next = MILESTONES.find(milestone => milestone.days > days);
  const nextDate = next && sobrietyDate ? new Date(`${sobrietyDate}T00:00:00`) : null;
  if (nextDate && next) nextDate.setDate(nextDate.getDate() + next.days);
  const dayKey = `design_test_day_${profile?.id || "local"}`;
  useEffect(()=>{setSubstances(profile?.substances || []);},[profile?.substances]);
  useEffect(()=>{updateCoinData({days,color:profile?.coin_color || "#FF329F",displayName:profile?.display_name || ""});},[days,profile?.coin_color,profile?.display_name,updateCoinData]);
  useEffect(()=>{let active=true;void AsyncStorage.getItem(dayKey).then(saved=>{if(active&&saved!==null)setDay(saved);}).catch(()=>{});return()=>{active=false;};},[dayKey]);
  useFocusEffect(useCallback(() => {
    let active = true;
    void AsyncStorage.getItem("v1ce_widget_friends_preview").then(saved => {
      if (!active) return;
      if (saved) {
        try {
          const value: unknown = JSON.parse(saved);
          if (Array.isArray(value)) {
            const selected = value.filter((id): id is string =>
              typeof id === "string" && LOUNGE_PREVIEW_FRIENDS.some(friend => friend.id === id)).slice(0, 3);
            if (selected.length) setSelectedIds(selected);
          }
        } catch {}
      }
      return refreshWidgetFriendsForUser(profile?.id || "local-design-test");
    }).catch(error => console.warn("Could not publish preview widget friends", error));
    return () => { active = false; };
  }, [profile?.id]));
  const persist = (values: Record<string, unknown>) => {
    if (!profile?.id) { Alert.alert("Design Test", "Wait for your local profile to load."); return Promise.resolve(); }
    const id = profile.id;
    const revision = ++saveRevision.current;
    const operation = saveQueue.current.then(async () => {
      const { data, error } = await supabase.from(TABLES.SobrietyProfile).update(values).eq("id", id).select().single();
      if (error || !data) {
        if (revision === saveRevision.current) { setSubstances(profile.substances || []); Alert.alert("Couldn’t save", error?.message || "The local profile could not be saved."); }
        return;
      }
      if (revision === saveRevision.current) setProfile(data);
    }).catch(() => { if (revision === saveRevision.current) Alert.alert("Couldn’t save", "Try again when the local preview is available."); });
    saveQueue.current = operation;
    return operation;
  };
  const saveDay = async()=>{try{const value=draftDay.trim()||day;await AsyncStorage.setItem(dayKey,value);setDay(value);setEditingDay(false);}catch{Alert.alert("Design Test","Couldn't save the local preview.");}};
  const renderCoin = (size:number) => <SobrietyCoin key={colors.background}
              days={days}
              sobrietyDate={sobrietyDate}
              shape={profile?.coin_shape || "circle"}
              color={profile?.coin_color || "#FF329F"}
              numberStyle={profile?.number_style || "roboto"}
              size={size}
              displayName={profile?.display_name || ""}
              motto={profile?.coin_motto}
              backIcon={profile?.coin_back_icon || "none"}
              customShapePath={profile?.coin_shape_path || undefined}
              showBorder={profile?.coin_show_border ?? true}
              coinPhoto={profile?.coin_photo || undefined}
              borderColor={profile?.coin_border_color || undefined}
              numberColor={profile?.coin_number_color || undefined}
              imageOnlyMode={profile?.coin_image_only || false}
              background={profile?.coin_background}
              substances={substances}
            />;
  return <>
    <ScrollView style={{backgroundColor:colors.background}} contentContainerStyle={s.page} showsVerticalScrollIndicator={false}>
      <Text style={[s.testLabel,{color:colors.mutedForeground}]}>DESIGN TEST · PROGRESS FIRST · LOCAL DATA</Text>
      <View style={s.hero}>
        <View style={s.focusRow}><Text accessibilityLabel={`${days} days`} adjustsFontSizeToFit minimumFontScale={0.65} numberOfLines={1} style={[s.days,{color:colors.foreground,transform:[{translateX:Math.max(0,width-40-12-Math.min(220,Math.round(width*0.56)))*0.125},{scale:1.25}]}]}>{formatCount(days)}</Text>{renderCoin(Math.min(220,Math.round(width * 0.56)))}</View>
        <View style={s.rotating}><RotatingLabel/></View>
        <View style={s.actions}><Pressable accessibilityRole="button" onPress={()=>router.push("/settings")} style={[s.outline,{borderColor:colors.foreground}]}><Text style={[s.actionText,{color:colors.foreground}]}>COIN SETTINGS</Text><Feather name="arrow-up-right" size={16} color={colors.foreground}/></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Expand 3D coin" onPress={()=>setExpandedCoin(true)} style={s.textAction}><Text style={[s.link,{color:colors.mutedForeground}]}>Expand coin</Text></Pressable></View>
      </View>
      <View style={[s.journey,{borderColor:colors.border}]}><View style={s.between}><View style={{flex:1}}><Text style={[s.kicker,{color:colors.mutedForeground}]}>STARTED ON</Text><Text style={[s.date,{color:colors.foreground}]}>{sobrietyDate?new Date(`${sobrietyDate}T00:00:00`).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"}):"Not set"}</Text></View><Pressable accessibilityRole="button" accessibilityState={{expanded:dateEditorOpen}} onPress={()=>setDateEditorOpen(value=>!value)} style={s.textAction}><Text style={[s.link,{color:colors.mutedForeground}]}>Edit date</Text></Pressable></View>{dateEditorOpen?<View style={{marginTop:14}}><CalendarField value={sobrietyDate} onChange={date=>{void persist({sobriety_date:date});setDateEditorOpen(false);}}/></View>:null}<View style={{marginTop:16}}><SobrietyCounter sobrietyDate={sobrietyDate}/></View></View>
      <DesignMilestones key={user?.id} days={days} sobrietyDate={sobrietyDate} userId={user?.id}/>
      <View style={[s.section,s.rule,{borderColor:colors.border}]}><View style={s.between}><Text style={[s.heading,{color:colors.foreground}]}>YOUR 3</Text><Pressable accessibilityRole="button" onPress={()=>router.push("/lounge?view=friends")} style={s.textAction}><Text style={[s.link,{color:colors.foreground}]}>Lounge →</Text></Pressable></View><View style={s.friends}>{selectedIds.map(id=>{const friend=LOUNGE_PREVIEW_FRIENDS.find(item=>item.id===id);return friend?<Pressable accessibilityRole="button" accessibilityLabel={`Open ${friend.name} in Lounge`} key={id} onPress={()=>router.push(`/lounge?view=friends&profile=${id}`)} style={s.friend}><FriendAvatar seed={friend.avatarSeed} size={60}/><Text style={[s.friendName,{color:colors.foreground}]}>{friend.name}</Text></Pressable>:null;})}</View></View>
      <View style={[s.section,s.rule,{borderColor:colors.border}]}><Pressable accessibilityRole="button" accessibilityState={{expanded:detailsOpen}} onPress={()=>setDetailsOpen(value=>!value)} style={s.between}><View style={{flex:1}}><Text style={[s.heading,{color:colors.foreground}]}>WHAT’S YOUR DOC?</Text><Text style={[s.body,{color:colors.mutedForeground}]}>{substances.join(", ")||"Choose your DOC"}</Text></View><Feather name={detailsOpen?"chevron-up":"chevron-down"} size={20} color={colors.foreground}/></Pressable>{detailsOpen?<View style={{marginTop:16}}><SubstanceChecklist selected={substances} onChange={next=>{setSubstances(next);void persist({substances:next});}}/></View>:null}</View>
    </ScrollView>
    <Modal visible={expandedCoin} animationType="slide" onRequestClose={()=>setExpandedCoin(false)}><View style={{flex:1,backgroundColor:colors.background,paddingTop:Math.max(insets.top,60),paddingBottom:insets.bottom}}><View style={s.modalBar}><Text style={[s.heading,{color:colors.foreground}]}>YOUR COIN</Text><Pressable accessibilityRole="button" accessibilityLabel="Close expanded coin" onPress={()=>setExpandedCoin(false)} style={s.close}><Feather name="x" size={26} color={colors.foreground}/></Pressable></View><View style={s.expanded}>{renderCoin(Math.min(width-40,360))}<Text style={[s.body,{color:colors.mutedForeground}]}>Tap to flip</Text></View></View></Modal>
    <Modal visible={editingDay} animationType="slide" onRequestClose={()=>setEditingDay(false)}><View style={{flex:1,backgroundColor:colors.background,padding:22,paddingTop:Math.max(insets.top,60)+12,paddingBottom:Math.max(insets.bottom,22)}}><View style={s.between}><Text style={[s.heading,{color:colors.foreground}]}>DAY STATUS</Text><Pressable accessibilityRole="button" accessibilityLabel="Cancel Day Status" onPress={()=>setEditingDay(false)} style={s.close}><Feather name="x" size={26} color={colors.foreground}/></Pressable></View><Text style={[s.preview,{color:colors.mutedForeground}]}>Local design test only.</Text><TextInput accessibilityLabel="Your Day Status" value={draftDay} onChangeText={setDraftDay} multiline style={[s.input,{color:colors.foreground,borderColor:colors.border}]}/><Pressable accessibilityRole="button" onPress={()=>{void saveDay();}} style={[s.outline,{backgroundColor:colors.foreground,marginTop:18}]}><Text style={[s.actionText,{color:colors.background}]}>SAVE TEST STATUS</Text></Pressable></View></Modal>
  </>;
}
const s=StyleSheet.create({
 page:{paddingHorizontal:20,paddingTop:12,paddingBottom:44},testLabel:{fontFamily:fonts.bodyBold,fontSize:10,letterSpacing:1.1,marginBottom:12},hero:{paddingBottom:22},focusRow:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:12},days:{fontFamily:fonts.display,fontSize:84,lineHeight:96,letterSpacing:-1,flex:1},rotating:{width:"100%",marginTop:8},actions:{flexDirection:"row",alignItems:"center",gap:16,marginTop:16,flexWrap:"wrap"},outline:{minHeight:46,borderWidth:1,paddingHorizontal:16,paddingVertical:12,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:10},actionText:{fontFamily:fonts.black,fontSize:11,letterSpacing:.6},textAction:{minHeight:44,justifyContent:"center"},link:{fontFamily:fonts.body,fontSize:13,textDecorationLine:"underline"},journey:{borderTopWidth:1,borderBottomWidth:1,paddingVertical:18},between:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:12,minHeight:44},kicker:{fontFamily:fonts.bodyBold,fontSize:10,letterSpacing:1.5},date:{fontFamily:fonts.bodyBold,fontSize:14,marginTop:6},section:{paddingTop:22,marginTop:4},rule:{borderTopWidth:1,marginTop:22},heading:{fontFamily:fonts.display,fontSize:30,lineHeight:36},next:{fontFamily:fonts.display,fontSize:22},context:{fontFamily:fonts.body,fontSize:12},track:{height:3,marginTop:12,marginBottom:20},body:{fontFamily:fonts.body,fontSize:15,lineHeight:23,marginTop:8},preview:{fontFamily:fonts.body,fontSize:11,lineHeight:17,marginTop:8},friends:{flexDirection:"row",justifyContent:"space-around",marginTop:14,gap:12},friend:{alignItems:"center",gap:8,minWidth:64},friendName:{fontFamily:fonts.body,fontSize:13},modalBar:{paddingHorizontal:20,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},close:{width:44,height:44,alignItems:"center",justifyContent:"center"},expanded:{flex:1,alignItems:"center",justifyContent:"center",paddingBottom:30},input:{fontFamily:fonts.body,fontSize:17,lineHeight:26,borderWidth:1,minHeight:140,padding:14,marginTop:20,textAlignVertical:"top"}
});
