import { ArrowUp } from "@/image/icons";
import { StyleSheet, Text, View } from "react-native";

export function Insentif() {
    return (
        <View style={styles.container}>
            <View style={styles.insentifWrap}>
                <Text style={styles.insentifTitle}>Estimasi Insentif</Text>

                <View style={styles.insentif}>
                    <Text style={styles.money}>Rp. 3.401.050</Text>
                </View>

                <View style={styles.persenWrap}>
                    <ArrowUp style={styles.arrow} />
                    <Text style={styles.persenText}>+ 12.4%</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 23,
    },
    insentifWrap: {
        position: 'relative',
        backgroundColor: '#FFD54F',
        height: 100,
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    insentifTitle: {
        position: 'absolute',
        top: 16,
        left: 16,
        fontSize: 16,
        fontWeight: '600',
        color: '#1C1C1E',
    },
    insentif: {
        flex: 1,
        justifyContent: 'center',
        paddingTop: 10,
    },
    money: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1C1C1E',
        letterSpacing: 3,
    },
    arrow: {
        height: 22,
        width: 22,
        marginBottom: 7,
    },
    persenWrap: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 10,
    },
    persenText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1C1C1E',
    },
});