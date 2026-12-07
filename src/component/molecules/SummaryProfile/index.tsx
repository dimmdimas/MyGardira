import { Gap } from "@/component/atoms";
import { NumberRank } from "@/component/atoms/NumberRank";
import { StyleSheet, Text, View } from "react-native";
import { ValueBox } from "../ValueBox";

interface SummaryProfileProps {
    rankMcy?: number;
    rankCar?: number;
    amount?: string;
    percentage?: string;
    symbolPercentage?: "up" | "down";
}

export function SummaryProfile({
    rankMcy = 0,
    rankCar = 0,
    amount = "Rp 0",
    percentage = "0%",
    symbolPercentage = "up",
}: SummaryProfileProps) {
    return (
        <View style={styles.rekapWrap}>
            <Text style={styles.title}>This Month’s Summary</Text>
            <NumberRank rankMcy={rankMcy} rankCar={rankCar} />
            <Gap height={5} />
            <ValueBox
                type="data-only"
                title="Estimasi Insentif"
                amount={amount}
                percentage={percentage}
                symbolPercentage={symbolPercentage}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    rekapWrap: {
        padding: 20,
        backgroundColor: "#FFD54F",
        alignItems: "center",
        borderRadius: 15,
        marginTop: 20,
        marginBottom: 20,
        gap: 10,
    },
    title: {
        fontSize: 15,
        fontWeight: "700",
        color: "#1C1C1E",
    },
});