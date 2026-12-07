import { ArrowDown, ArrowUp } from "@/image/icons";
import { Fonts } from "@/utils/fonts";
import { StyleSheet, Text, View } from "react-native";

interface iValueBox {
  type?: "with-box" | "data-only";
  title?: string;
  amount?: string;
  percentage?: string;
  symbolPercentage?: "up" | "down";
  bgColor?: string;
}

export function ValueBox({
  type = "with-box",
  title,
  amount = "Rp. *.***.***",
  percentage = "+ **.*%",
  symbolPercentage = "up",
  bgColor = "#FFD54F",
}: iValueBox) {
  const isWithBox = type === "with-box";
  const ArrowIcon = symbolPercentage === "up" ? ArrowUp : ArrowDown;

  return (
    <View
      style={
        isWithBox
          ? [styles.boxContainer, { backgroundColor: bgColor }]
          : styles.dataOnlyContainer
      }
    >
      {title && (
        <Text style={[styles.title, !isWithBox && styles.titleDataOnly]}>
          {title}
        </Text>
      )}

      <View style={isWithBox ? styles.boxRow : styles.dataOnlyRow}>
        <Text
          style={[styles.money, !isWithBox && styles.moneyDataOnly]}
          numberOfLines={1}
        >
          {amount}
        </Text>

        <View style={[styles.persenWrap, !isWithBox && styles.persenDataOnly]}>
          <ArrowIcon style={styles.arrow} />
          <Text style={styles.persenText}>{percentage}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  boxContainer: {
    marginTop: 23,
    minHeight: 100,
    borderRadius: 16,
    padding: 16,
    justifyContent: "space-between",
  },
  dataOnlyContainer: {
    width: "100%",
    marginTop: 12,
    alignItems: "center",
  },
  title: {
    fontSize: 15,
    fontFamily: Fonts.medium,
    color: "#1C1C1E",
    marginBottom: 8,
  },
  titleDataOnly: {
    fontSize: 13,
    fontFamily: Fonts.medium,
    textAlign: "center",
    marginBottom: 6,
  },
  boxRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dataOnlyRow: {
    width: "100%",
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  money: {
    fontSize: 20,
    fontFamily: Fonts.extraBold,
    color: "#1C1C1E",
    letterSpacing: 1.5,
  },
  moneyDataOnly: {
    letterSpacing: 0.5,
    textAlign: "center",
    paddingHorizontal: 72,
  },
  persenWrap: {
    alignItems: "center",
  },
  persenDataOnly: {
    position: "absolute",
    right: 0,
  },
  arrow: {
    height: 22,
    width: 22,
    marginBottom: 7,
  },
  persenText: {
    fontSize: 13,
    fontFamily: Fonts.bold,
    color: "#1C1C1E",
  },
});