import { Fonts } from "@/utils/fonts";
import { StyleSheet, Text, View } from "react-native";
import { Gap } from "../Gap";

interface iNumberRank {
    rankMcy?: number;
    rankCar?: number;
}


export function NumberRank({ rankMcy, rankCar }: iNumberRank) {
    return (
        <View style={styles.peringkatWrap}>
            <View style={styles.rankWrap}>
                <Text style={styles.numberRank}>#{rankMcy ?? 0}</Text>
                <Text style={styles.typeRank}>mcy</Text>
            </View>
            <Gap width={20} />
            <View style={styles.rankWrap}>
                <Text style={styles.numberRank}>#{rankCar ?? 0}</Text>
                <Text style={styles.typeRank}>car</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    peringkatWrap: {
        flexDirection: 'row',
    },
    rankWrap: {
        alignItems: 'center'
    },
    numberRank: {
        fontSize: 30,
        fontFamily: Fonts.extraBold,
    },
    typeRank: {
        fontSize: 14,
        fontFamily: Fonts.medium,
        marginTop: -5
    }
})