import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import { fonts } from "@/constants/typography";
import { daysSince } from "@/constants/app";
import SobrietyCoin from "@/components/coin/SobrietyCoin";
import { useTranslation } from "@/lib/i18n";

export default function CoinScreen() {
  const { profile } = useAuth();
  const colors = useColors();
  const router = useRouter();
  const { t } = useTranslation();
  if (!profile) return <View style={{flex:1,backgroundColor:colors.background}} />;
  return (
    <ScrollView style={{backgroundColor:colors.background}} contentContainerStyle={styles.page}>
      <Text style={[styles.title,{color:colors.foreground}]}>{t("nav.coin")}</Text>
      <Text style={[styles.sub,{color:colors.mutedForeground}]}>{t("coin.subtitle")}</Text>
      <View style={styles.coin}>
        <SobrietyCoin
          days={daysSince(profile.sobriety_date)}
          sobrietyDate={profile.sobriety_date || undefined}
          shape={profile.coin_shape || "circle"}
          color={profile.coin_color || "#F5D680"}
          numberStyle={profile.number_style || "roboto"}
          size={285}
          displayName={profile.display_name || ""}
          motto={profile.coin_motto || "FREE FROM"}
          backIcon={profile.coin_back_icon || "none"}
          substances={profile.substances || []}
          showBorder={profile.coin_show_border ?? true}
          borderColor={profile.coin_border_color || undefined}
          numberColor={profile.coin_number_color || undefined}
        />
      </View>
      <TouchableOpacity onPress={()=>router.push("/settings")} style={[styles.btn,{borderColor:colors.foreground}]}>
        <Text style={[styles.btnText,{color:colors.foreground}]}>{t("coin.customizeInSettings")}</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="My time display" onPress={()=>router.push("/time-display")} style={[styles.btn,styles.secondary,{borderColor:colors.foreground}]}><Text style={[styles.btnText,{color:colors.foreground}]}>MY TIME DISPLAY</Text></TouchableOpacity>
    </ScrollView>
  );
}
const styles=StyleSheet.create({
  page:{padding:20,paddingBottom:56},
  title:{fontFamily:fonts.display,fontSize:64,lineHeight:78,paddingTop:8},
  sub:{fontFamily:fonts.body,fontSize:14,marginTop:-6},
  coin:{alignItems:"center",paddingTop:12,paddingBottom:8},
  gesture:{fontFamily:fonts.body,fontSize:13,textAlign:"center",marginBottom:16},
  secondary:{marginTop:12},
  btn:{borderWidth:2,minHeight:52,alignItems:"center",justifyContent:"center"},
  btnText:{fontFamily:fonts.black,fontSize:12,letterSpacing:1.7},
});
