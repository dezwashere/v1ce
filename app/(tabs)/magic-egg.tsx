import React, { useMemo, useRef, useState } from "react";
import { Animated, Easing, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { fonts } from "@/constants/typography";

const RESPONSES = ["SLEEP ON IT.", "TAKE THE NEXT STEP.", "NOT YET.", "TRUST YOUR GUT.", "ASK AGAIN TOMORROW.", "KEEP IT SIMPLE.", "YOU ALREADY KNOW."];
const SERIOUS = /suicid|kill myself|hurt myself|overdose|emergency|chest pain|can't breathe|cant breathe|poison|bleeding heavily/i;

export default function MagicEggScreen() {
  const router = useRouter();
  const colors = useColors();
  const [question, setQuestion] = useState("Should I take the next step?");
  const [answer, setAnswer] = useState("SLEEP ON IT.");
  const shake = useRef(new Animated.Value(0)).current;
  const answerIndex = useMemo(() => Math.abs(question.trim().split("").reduce((sum, value) => sum + value.charCodeAt(0), 0)) % RESPONSES.length, [question]);
  const ask = () => {
    const clean = question.trim();
    if (!clean) return;
    setAnswer(SERIOUS.test(clean) ? "TALK TO SOMEONE YOU TRUST." : RESPONSES[answerIndex]);
    shake.setValue(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 90, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 90, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 1, duration: 90, easing: Easing.linear, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 90, easing: Easing.linear, useNativeDriver: true }),
    ]).start();
  };
  const reset = () => { setQuestion(""); setAnswer(""); };

  return <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={() => router.back()} style={styles.back}><Text style={[styles.backText, { color: colors.foreground }]}>‹ LOUNGE</Text></TouchableOpacity>
      <Text style={[styles.title, { color: colors.foreground }]}>ASK THE MAGIC EGG</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>A little perspective when you need it.</Text>
      <TextInput
        value={question}
        onChangeText={(text) => {
          setQuestion(text);
          setAnswer("");
        }}
        onSubmitEditing={ask}
        placeholder="Ask a question..."
        placeholderTextColor={colors.mutedForeground}
        style={[styles.input, { borderColor: colors.border, color: colors.foreground }]}
      />
      <Animated.View style={{ transform: [{ translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] }) }] }}>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel="Ask the Magic Egg" activeOpacity={.88} onPress={ask} style={styles.eggButton}>
        <Svg width={270} height={350} viewBox="0 0 270 350">
          <Path d="M135 10 C82 10 37 91 27 178 C16 277 64 335 135 335 C206 335 254 277 243 178 C233 91 188 10 135 10 Z" fill="#FFF9EC" stroke={colors.foreground} strokeWidth={4}/>
        </Svg>
        <Text numberOfLines={3} adjustsFontSizeToFit minimumFontScale={.55} style={[styles.answer, { color: "#0A0A0A" }]}>{answer || "ASK ME"}</Text>
      </TouchableOpacity>
      </Animated.View>
      <Text style={[styles.spoken, { color: colors.mutedForeground }]}>{answer ? "THE EGG HAS SPOKEN" : "TAP THE EGG"}</Text>
      <TouchableOpacity onPress={reset} style={[styles.primary, { backgroundColor: colors.foreground }]}><Text style={[styles.primaryText, { color: colors.background }]}>ASK ANOTHER</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => router.back()} style={styles.done}><Text style={[styles.doneText, { color: colors.foreground }]}>DONE</Text></TouchableOpacity>
      <Text style={[styles.disclaimer, { color: colors.mutedForeground }]}>For fun and reflection—not professional advice.</Text>
    </ScrollView>
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 44 },
  back: { alignSelf: "flex-start", paddingVertical: 8, marginBottom: 12 },
  backText: { fontFamily: fonts.black, fontSize: 14, letterSpacing: 1.1 },
  title: { fontFamily: fonts.display, fontSize: 47, lineHeight: 54, letterSpacing: .5 },
  subtitle: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24, marginTop: 5, marginBottom: 22 },
  input: { borderWidth: 1, minHeight: 58, paddingHorizontal: 14, fontFamily: fonts.body, fontSize: 16 },
  eggButton: { width: 270, height: 350, alignSelf: "center", alignItems: "center", justifyContent: "center", marginTop: 24 },
  answer: { position: "absolute", width: 190, textAlign: "center", fontFamily: fonts.black, fontSize: 23, lineHeight: 29 },
  spoken: { textAlign: "center", fontFamily: fonts.black, fontSize: 13, letterSpacing: 1.7, marginTop: 10 },
  primary: { minHeight: 58, alignItems: "center", justifyContent: "center", marginTop: 28 },
  primaryText: { fontFamily: fonts.black, fontSize: 17, letterSpacing: .8 },
  done: { alignSelf: "center", padding: 16, marginTop: 8 },
  doneText: { fontFamily: fonts.black, textDecorationLine: "underline", fontSize: 15, letterSpacing: 1 },
  disclaimer: { textAlign: "center", fontFamily: fonts.body, fontSize: 12, marginTop: 16 },
});
