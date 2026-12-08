import React from "react";
import { useTimeDisplay } from "@/hooks/useTimeDisplay";
import { formatProgress, type TimeDisplayFormat } from "@/lib/timeDisplay";
import { normalizeCoinFont } from "@/constants/coinFonts";
import { Platform, StyleSheet, View } from "react-native";
import { V1CECoinView } from "@/modules/v1ce-coin-renderer/src";

export type Coin3DPreviewProps = {
  days?: number;
  sobrietyDate?: string;
  timeFormat?: TimeDisplayFormat;
  displayName?: string;
  motto?: string;
  substances?: string[];
  color?: string;
  numberStyle?: string;
  borderColor?: string;
  numberColor?: string;
  showBorder?: boolean;
  size?: number;
  showBack?: boolean;
};

export default function Coin3DPreview(props: Coin3DPreviewProps) {
  const { format } = useTimeDisplay();
  if (Platform.OS !== "ios") return null;
  if (!V1CECoinView) throw new Error("V1CECoinRenderer is required for the approved iOS coin experience.");
  const selected = props.timeFormat || format;
  const milestone = formatProgress(props.days || 0, selected, { startDate: props.sobrietyDate, compact: selected === "calendar" }).toUpperCase();
  const size = props.size || 260;
  // The native back already includes FREE FROM. Only send an additional custom
  // message, otherwise its default is rendered twice on the same face.
  const motto = (props.motto || "").trim().slice(0, 20);
  const requestJSON = JSON.stringify({
    displayName: (props.displayName || "").slice(0, 20),
    milestone,
    coinMotto: motto.toUpperCase().replace(/\s+/g, " ") === "FREE FROM" ? "" : motto,
    selections: (props.substances || []).slice(0, 3),
    color: props.color || "gold",
    borderColor: props.borderColor || undefined,
    numberColor: props.numberColor || undefined,
    showBorder: props.showBorder ?? true,
    numberStyle: normalizeCoinFont(props.numberStyle),
    showBack: !!props.showBack,
    width: size,
    height: size,
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <V1CECoinView style={StyleSheet.absoluteFill} requestJSON={requestJSON} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: "transparent" },
});
