import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { COIN_FONT_STYLES, COIN_FONT_KEYS, normalizeCoinFont } from "@/constants/coinFonts";
import { useRouter } from "expo-router";
import { usePremium } from "@/context/PremiumContext";
import { fonts } from "@/constants/typography";

export default function NumberStylePicker({value,onChange}:{value:string;onChange:(value:string)=>void}){
 const colors=useColors(); const {isPremium}=usePremium(); const router=useRouter();
 return <View style={styles.wrap}>{COIN_FONT_KEYS.map(key=>{const style=COIN_FONT_STYLES[key];const locked=style.premium&&!isPremium;const active=normalizeCoinFont(value,isPremium)===key;return <TouchableOpacity key={key} onPress={()=>locked?router.push("/(tabs)/premium"):onChange(key)} style={[styles.card,{borderColor:active?colors.foreground:colors.border},locked&&{opacity:.42}]}>
  {locked?<Feather name="lock" size={12} color={colors.mutedForeground} style={styles.lock}/>:null}
  <Text style={{color:colors.foreground,fontFamily:style.fontFamily,fontSize:40,lineHeight:48}}>42</Text>
  <Text numberOfLines={1} style={[styles.name,{color:colors.foreground}]}>{style.label}</Text>
 </TouchableOpacity>})}</View>;
}
const styles=StyleSheet.create({wrap:{flexDirection:"row",flexWrap:"wrap",gap:8},card:{width:"31.4%",minHeight:110,borderWidth:2,alignItems:"center",justifyContent:"center",paddingVertical:12,paddingHorizontal:4},name:{fontSize:10,fontFamily:fonts.body,marginTop:4,textAlign:"center"},lock:{position:"absolute",right:8,top:8}});
