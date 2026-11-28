import { Gap } from "@/component/atoms";
import { dummyProfile, logo } from "@/image/illustrator";
import { Image, StyleSheet, Text, View } from "react-native";

export function CardProfile() {
    return (
        <View style={styles.card}>
            <View style={styles.containerProfile}>
                <View style={styles.profileWrap}>
                    <Image source={dummyProfile} style={styles.photoProfile} />
                    <View> 
                        <Text style={styles.text}>Welcome</Text>
                        <Text style={styles.name}>Tomat</Text>
                    </View>
                    
                </View>
                <Image source={logo} style={styles.logoCard} />
            </View>

            <View style={styles.dataRank}>
                <View>
                    <Text style={styles.text}>Last Update Data : </Text>
                    <Gap height={10} />
                    <Text style={styles.text}>12 Oktober 2026, 16:00:00</Text>
                </View>

                <View style={styles.peringkatWrap}>
                    <View style={styles.rankWrap}>
                        <Text style={styles.numberRank}># 1</Text>
                        <Text style={styles.typeRank}>mcy</Text>
                    </View>
                    <Gap width={27} />
                    <View style={styles.rankWrap}>
                        <Text style={styles.numberRank}># 30</Text>
                        <Text style={styles.typeRank}>car</Text>
                    </View>
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFD54F',
        padding: 26,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    containerProfile: {
      flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    profileWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 23,
    },
    photoProfile: {
        height: 80,
        width: 80,
        borderRadius: 40,
        marginRight: 10
    },
    text: {
        fontSize: 14,
        fontWeight: '400'
    },
    name: {
        fontSize: 18,
        fontWeight: '700',
        marginTop: 5
    },
    logoCard: {
        width: 80,
        height: 30,
        resizeMode: 'contain',
    },
    dataRank: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        justifyContent: 'space-between'
    },
    peringkatWrap: {
        flexDirection: 'row',
    },
    rankWrap: {
        alignItems: 'center'
    },
    numberRank: {
        fontSize: 30,
        fontWeight: '800'
    },
    typeRank: {
        fontSize: 14,
        fontWeight: '400'
    }
})