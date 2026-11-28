import { CardAchievement, CardProfile, Chart, Insentif } from "@/component/molecules";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";



export default function Home() {
    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView>
                <CardProfile />

                <View style={styles.container}>

                    <Insentif />

                    <View style={styles.CartPPD}>
                        <Text style={styles.textPPD}>PPD achievements this month</Text>
                        <View style={styles.wrapCard}>
                            <CardAchievement ppd={895} type='motorcycle' arrow="up" />
                            <CardAchievement ppd={50} type="car" arrow="down" />
                        </View>
                    </View>

                    <Chart />
                    {/* <Chart /> */}
                </View>

            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1
    },
    container: {
        paddingHorizontal: 26,
        marginBottom: 120
    },
    CartPPD: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        paddingVertical: 16,
        paddingHorizontal: 16,
        marginTop: 16
    },
    wrapCard: {
        flexDirection: 'row',
        gap: 16
    },
    textPPD: {
        marginBottom: 16,
        fontSize: 16,
        fontWeight: '600',
        color: '#1C1C1E',
    }
})