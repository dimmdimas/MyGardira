import { Car, Mcy } from "@/image/icons";
import { StyleSheet, Text, View } from "react-native";

interface iMonthlySummaryCard {
  month: string;
  mcyTotal: number | string;
  carTotal: number | string;
  bgColor?: string;
}

export function MonthlySummaryCard({
  month,
  mcyTotal,
  carTotal,
  bgColor = "#e0e0e0",
}: iMonthlySummaryCard) {
  return (
    <View style={[styles.card, { backgroundColor: bgColor }]}>
      <Text style={styles.month}>{month}</Text>

      <View style={styles.columns}>
        <View style={styles.col}>
          <Mcy style={styles.icon} />
          <Text style={styles.value}>{mcyTotal}</Text>
        </View>

        <View style={styles.col}>
          <Car style={styles.icon} />
          <Text style={styles.value}>{carTotal}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 16,
    minHeight: 112,
    justifyContent: "space-between",
  },
  month: {
    fontSize: 15,
    fontWeight: "500",
    color: "#1E1E20",
  },
  columns: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    marginTop: 8,
  },
  col: {
    alignItems: "center",
    gap: 8,
  },
  icon: {
    color: '#000000',
    transform: [{ scale: 0.8 }]
  },
  value: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0A0A23",
    letterSpacing: 1,
  },
});