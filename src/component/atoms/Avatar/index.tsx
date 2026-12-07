import { Fonts } from "@/utils/fonts";
import { Image, ImageSourcePropType, StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";

interface iAvatar {
  name?: string;
  img: ImageSourcePropType;
  size?: "besar" | "kecil" | number;
  rank?: string | number;
  ppd?: number;
  style?: StyleProp<ViewStyle>;
}

const PRESET = {
  besar: { img: 100, badge: 30, font: 14, bg: "#FFD54F", label: 14, weight: "800" as const, maxWidth: 120 },
  kecil: { img: 60, badge: 20, font: 10, bg: "#D9D9D9", label: 12, weight: "500" as const, maxWidth: 96 },
};

export function Avatar({ name, img, size = "kecil", rank, ppd, style }: iAvatar) {
  const isNum = typeof size === "number";
  const p = isNum ? PRESET.kecil : PRESET[size];
  const imgSize = isNum ? size : p.img;
  const badgeSize = isNum ? Math.round(size / 3) : p.badge;
  const fontSize = isNum ? Math.max(10, Math.round(size / 4)) : p.font;
  const nameMaxWidth = isNum ? Math.max(80, Math.round(size * 1.6)) : p.maxWidth;

  return (
    <View style={[styles.wrap, { maxWidth: nameMaxWidth }, style]}>
      <Image
        source={img}
        style={[styles.img, { width: imgSize, height: imgSize, borderRadius: imgSize / 2 }]}
      />

      {rank != null && (
        <View
          style={[
            styles.badge,
            {
              width: badgeSize,
              height: badgeSize,
              borderRadius: badgeSize / 2,
              backgroundColor: isNum ? "#D9D9D9" : p.bg,
            },
          ]}
        >
          <Text style={[styles.badgeText, { fontSize }]}>{rank}</Text>
        </View>
      )}

      {name && (
        <Text
          style={[
            styles.name,
            { fontSize: p.label, fontWeight: p.weight, maxWidth: nameMaxWidth },
          ]}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {name}
        </Text>
      )}
      {ppd != null && (
        <Text style={[styles.ppd, { fontSize: p.label, fontWeight: p.weight }]}>
          {ppd}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center" },
  img: { marginBottom: 5 },
  badge: {
    position: "absolute",
    top: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontWeight: "900", color: "#1C1C1E" },
  name: {
    color: "#1C1C1E",
    marginBottom: 1,
    fontFamily: Fonts.medium,
    textAlign: "center",
  },
  ppd: { color: "#1C1C1E", textAlign: "center" },
});