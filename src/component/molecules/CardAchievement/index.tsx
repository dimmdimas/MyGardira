import { ArrowDown, ArrowUp, Car, Mcy } from "@/image/icons";
import { Fonts } from "@/utils/fonts";
import { StyleSheet, Text, View } from "react-native";

interface iCardAch {
    type: "motorcycle" | "car"
    ppd: number
    arrow: "up" | "down"
}

export function CardAchievement({ type, ppd, arrow }: iCardAch) {
    const isUp = arrow === "up"
    const isMcy = type === "motorcycle"

    return (
        <View style={[styles.cardContainer, { backgroundColor: isUp ? '#2BBE52' : '#D94143' }]}>
            <View style={styles.IconWarp}>
                {isMcy ? (
                    <Mcy style={styles.IconMcyCar} />
                ) : (
                    <Car style={styles.IconMcyCar} />
                )}
                <View style={styles.IconArrowWrap}>
                    {isUp ? (
                        <ArrowUp style={styles.IconArrow} />
                    ) : (
                        <ArrowDown style={styles.IconArrow} />
                    )}
                </View>
            </View>
            <View style={styles.TextWrap}>
                <Text style={styles.numberPPD}>{ppd}</Text>
            </View>
            <View style={styles.TextWrap}>
                <Text style={styles.title}>{type}</Text>
            </View>
        </View >
    )
}

const styles = StyleSheet.create({
    cardContainer: {
        borderRadius: 10,
        height: 160,
        flex: 1,
        justifyContent: 'space-between',
        paddingVertical: 14,
        paddingHorizontal: 18
    },
    TextWrap: {
        // justifyContent: 'space-between',
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center'

    },
    numberPPD: {
        fontSize: 25,
        fontFamily: Fonts.bold,
        color: '#FFFFFF',
    },
    title: {
        fontSize: 14,
        fontFamily: Fonts.medium,
        color: '#FFFFFF',
    },
    IconWarp: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    IconMcyCar: {
        color: '#ffffff'
    },
    IconArrow: {
        height: 20,
        width: 20
    },
    IconArrowWrap: {
        height: 32,
        width: 32,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center'
    }
})