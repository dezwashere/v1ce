import React from "react";
import { Image, View } from "react-native";
import LofiAvatar from "@/components/lounge/LofiAvatar";

export default function FriendAvatar({ seed, uri, size = 58 }: { seed: string; uri?: string | null; size?: number }) {
  const frame = { width: size, height: size, borderRadius: size / 2, overflow: "hidden" as const };
  if (uri && /^https:\/\//i.test(uri)) {
    return <View style={frame}><Image source={{ uri }} style={{ width: size, height: size }} resizeMode="cover" /></View>;
  }
  return <LofiAvatar seed={seed} size={size} />;
}
