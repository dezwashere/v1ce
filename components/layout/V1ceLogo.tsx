import React from "react";
import { Image, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

export default function V1ceLogo({ height = 28 }: { height?: number }) {
  const width = height * (287 / 184);

  return (
    <View style={{ height, width, overflow: "hidden" }}>
      <Svg
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 287 184"
      >
        {/* Join the V outline to the 1 tile without extending the white paper. */}
        <Path d="M61 39 L78 34 L84 148 L67 153 Z" fill="#0A0A0A" />
        {/* Keep the paper inside the V outline; the previous backing ended below it. */}
        <Path d="M9 54 L63 41 L78 145 L30 158 Z" fill="#FFFFFF" />
      </Svg>
      <Image
        accessibilityLabel="V1CE"
        source={require("../../assets/images/v1ce-wordmark-approved.png")}
        style={{ position: "absolute", left: 0, top: 0, width, height }}
        resizeMode="contain"
      />
    </View>
  );
}
