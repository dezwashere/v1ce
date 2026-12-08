import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts } from "@/constants/typography";
import { useColors } from "@/hooks/useColors";
import { ZODIAC_SIGNS, ZODIAC_SYMBOLS, type ZodiacSign } from "@/lib/horoscope";

type Props = {
  visible: boolean;
  value: ZodiacSign | "";
  onConfirm: (sign: ZodiacSign | "") => void;
  onCancel: () => void;
};

export default function ZodiacPickerSheet({ visible, value, onConfirm, onCancel }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<ZodiacSign | "">(value);

  useEffect(() => { if (visible) setDraft(value); }, [value, visible]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel="Cancel zodiac selection" />
        <View style={[styles.sheet, { backgroundColor: colors.background, paddingBottom: Math.max(insets.bottom + 12, 22) }]} accessibilityViewIsModal>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
            <Text accessibilityRole="header" style={[styles.title, { color: colors.foreground }]}>YOUR ZODIAC SIGN</Text>
            <Text style={[styles.help, { color: colors.mutedForeground }]}>Choose one, or leave it off your profile.</Text>
            <View style={styles.grid}>
              {ZODIAC_SIGNS.map(sign => {
                const selected = draft === sign;
                const foreground = selected ? colors.background : colors.foreground;
                return (
                  <TouchableOpacity key={sign} onPress={() => setDraft(sign)} accessibilityRole="button" accessibilityLabel={sign} accessibilityState={{ selected }} style={[styles.choice, { borderColor: selected ? colors.foreground : colors.border, backgroundColor: selected ? colors.foreground : "transparent" }]}>
                    <Text accessible={false} style={[styles.symbol, { color: foreground }]}>{ZODIAC_SYMBOLS[sign]}</Text>
                    <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={[styles.name, { color: foreground }]}>{sign}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity onPress={() => setDraft("")} accessibilityRole="button" accessibilityState={{ selected: !draft }} style={styles.clear}>
              <Text style={[styles.clearText, { color: colors.foreground }]}>Don’t show a sign{!draft ? " ✓" : ""}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onConfirm(draft)} accessibilityRole="button" style={[styles.done, { backgroundColor: colors.foreground }]}>
              <Text style={[styles.doneText, { color: colors.background }]}>DONE</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onCancel} accessibilityRole="button" style={styles.cancel}>
              <Text style={[styles.clearText, { color: colors.foreground }]}>Cancel</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.55)" },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 12, maxHeight: "90%" },
  handle: { width: 36, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 18 },
  title: { fontFamily: fonts.display, fontSize: 34, lineHeight: 40 },
  help: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, marginTop: 4, marginBottom: 18 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choice: { flexBasis: "23%", flexGrow: 1, minHeight: 76, borderWidth: 1, borderRadius: 6, alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: 3 },
  symbol: { fontSize: 27, lineHeight: 33 },
  name: { fontFamily: fonts.bodyMedium, fontSize: 11 },
  clear: { minHeight: 48, alignItems: "center", justifyContent: "center", marginVertical: 5 },
  clearText: { fontFamily: fonts.bodyMedium, fontSize: 13, textDecorationLine: "underline" },
  done: { minHeight: 50, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  doneText: { fontFamily: fonts.black, fontSize: 14, letterSpacing: 0.6 },
  cancel: { minHeight: 48, alignItems: "center", justifyContent: "center", marginTop: 3 },
});
