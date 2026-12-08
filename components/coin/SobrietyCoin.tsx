import React, { useRef, useState } from "react";
import { type TimeDisplayFormat } from "@/lib/timeDisplay";
import { type GestureResponderEvent, Platform, Pressable, StyleSheet, View } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import CoinFront from "@/components/CoinFront";
import CoinBack from "@/components/coin/CoinBack";
import Coin3DPreview from "@/components/coin/Coin3DPreview";

type Props = React.ComponentProps<typeof CoinFront> & {
  sobrietyDate?: string;
  timeFormat?: TimeDisplayFormat;
  motto?: string;
  substances?: string[];
  backIcon?: string;
};

export default function SobrietyCoin(props: Props) {
  const [flipped, setFlipped] = useState(false);
  const progress = useSharedValue(0);
  const size = props.size || 260;
  const touch = useRef({ x: 0, y: 0, moved: false });
  const startTouch = (event: GestureResponderEvent) => {
    touch.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY, moved: (event.nativeEvent.touches?.length || 0) > 1 };
  };
  const moveTouch = (event: GestureResponderEvent) => {
    if ((event.nativeEvent.touches?.length || 0) > 1 || Math.hypot(event.nativeEvent.pageX - touch.current.x, event.nativeEvent.pageY - touch.current.y) > 8) touch.current.moved = true;
  };

  const flip = () => {
    const next = !flipped;
    setFlipped(next);
    progress.value = withTiming(next ? 1 : 0, { duration: 520 });
  };

  if (Platform.OS === "ios") {
    return (
      <Pressable onTouchStart={startTouch} onTouchMove={moveTouch} onTouchEnd={moveTouch} onPress={(event) => {
        // A native pan must not also flip/rebuild the scene at touch release.
        // Native camera controls can consume move events, so also compare release.
        moveTouch(event);
        if (!touch.current.moved) flip();
      }}>
        <Coin3DPreview {...props} showBack={flipped} />
      </Pressable>
    );
  }

  const frontStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateY: `${interpolate(progress.value, [0, 1], [0, 180])}deg` },
    ],
    backfaceVisibility: "hidden",
  }));
  const backStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { rotateY: `${interpolate(progress.value, [0, 1], [180, 360])}deg` },
    ],
    backfaceVisibility: "hidden",
    position: "absolute",
  }));

  return (
    <Pressable onPress={flip}>
      <View style={[styles.stage, { width: size, height: size }]}>
        <Animated.View style={frontStyle}>
          <CoinFront {...props} />
        </Animated.View>
        <Animated.View style={backStyle}>
          <CoinBack
            size={props.size}
            color={props.color}
            shape={props.shape}
            motto={props.motto}
            substances={props.substances}
            customShapePath={props.customShapePath}
            showBorder={props.showBorder}
            borderColor={props.borderColor}
            numberColor={props.numberColor}
            numberStyle={props.numberStyle}
            coinPhoto={props.coinPhoto}
            background={props.background}
            imageOnlyMode={props.imageOnlyMode}
            days={props.days}
            displayName={props.displayName}
            backIcon={props.backIcon}
          />
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: "center", justifyContent: "center", overflow: "visible", backgroundColor: "transparent" },
});
