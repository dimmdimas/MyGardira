import { Gap } from "@/component/atoms";
import { NumberRank } from "@/component/atoms/NumberRank";
import { logo, maskotRegister } from "@/image/illustrator"; // ganti ke default avatar jika punya file khusus
import { Fonts } from "@/utils/fonts";
import { Image, StyleSheet, Text, View } from "react-native";

interface iCardProfile {
    name: string;
    update?: string;
    rankMcy?: number;
    rankCar?: number;
    avatar?: { uri: string };
    showRank?: boolean;
}

export function CardProfile({
    name,
    update,
    avatar,
    rankMcy,
    rankCar,
    showRank = true,
}: iCardProfile) {
    const imageSource = avatar ?? maskotRegister;

    return (
        <View style={styles.card}>
            <View style={styles.containerProfile}>
                <View style={styles.profileWrap}>
                    <Image source={imageSource} style={styles.photoProfile} />
                    <View style={styles.greetingBox}>
                        <Text style={styles.text} numberOfLines={1}>
                            Welcome
                        </Text>
                        <Text
                            style={styles.name}
                            numberOfLines={2}
                            ellipsizeMode="tail"
                        >
                            {name}
                        </Text>
                    </View>
                </View>
                <Image source={logo} style={styles.logoCard} />
            </View>

            <View style={styles.dataRank}>
                <View>
                    <Text style={styles.text}>Last Update Data : </Text>
                    <Gap height={10} />
                    <Text style={styles.text}>{update}</Text>
                </View>
                {showRank && <NumberRank rankMcy={rankMcy} rankCar={rankCar} />}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FFD54F",
        padding: 26,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    containerProfile: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8,
        marginBottom: 23,
    },
    profileWrap: {
        flex: 1,
        minWidth: 0,
        flexDirection: "row",
        alignItems: "center",
    },
    greetingBox: {
        flex: 1,
        minWidth: 0,
    },
    photoProfile: {
        height: 80,
        width: 80,
        borderRadius: 40,
        marginRight: 10,
        flexShrink: 0,
        resizeMode: "cover",
        backgroundColor: "#FFFFFF",
    },
    text: {
        fontSize: 14,
        fontFamily: Fonts.medium,
    },
    name: {
        fontSize: 18,
        fontFamily: Fonts.bold,
        marginTop: 5,
    },
    logoCard: {
        width: 80,
        height: 30,
        flexShrink: 0,
        resizeMode: "contain",
    },
    dataRank: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
        justifyContent: "space-between",
    },
});