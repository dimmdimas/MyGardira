import { ArrowUp } from "@/image/icons";
import { StyleSheet, Text, View } from "react-native";

export function Insentif() {
    return (
        <View style={styles.container}>
            <View style={styles.insentifWrap}>
                <View style={styles.insentif}>
                    <Text style={styles.insentifTitle}>Estimasi Insentif</Text>
                    <Text style={styles.money}>Rp. 3.401.050</Text>
                </View>
                <View style={styles.persenWrap}>
                    <ArrowUp style={styles.arrow} />
                    <Text>+ 12.4%</Text>
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        marginTop: 23,
        paddingHorizontal: 26
    },

    insentifWrap: {
        backgroundColor: '#FFD54F',
        height: 70,
        borderRadius: 13,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    insentif: {
        // backgroundColor: 'blue'
    },
    insentifTitle: {
        fontSize: 14
    },
    money: {
        fontSize: 20,
        fontWeight: '700',
        marginTop: 6,
        letterSpacing: 3
    },
    arrow: {
        height: 16,
        width: 16,
        marginBottom: 7
    },
    persenWrap: {
        alignItems: 'center'
    }
})