import { Fonts } from "@/utils/fonts";
import { Image, ImageRequireSource, ImageURISource, StyleSheet, Text, View } from "react-native";

interface iRankRow {
    img: ImageURISource | ImageRequireSource;
    name: string;
    rank: string;
    ppd: number;
}

export function RankRow({ img, name, rank, ppd }: iRankRow) {
    return (
        <View style={styles.wrap}>
            <View style={styles.wrapProfile}>
                <Text style={styles.font}>{rank}</Text>
                <Image source={img} style={styles.avatar} />
                <Text
                    style={[styles.font, styles.nameText]}
                    numberOfLines={2}
                    ellipsizeMode="tail"
                >
                    {name}
                </Text>
            </View>
            <Text style={styles.font}>{ppd}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
        borderBottomColor: '#797979',
        borderBottomWidth: 0.2,
        paddingVertical: 5,
    },
    avatar: {
        height: 40,
        width: 40,
        marginLeft: 30,
        borderRadius: 20,
        marginRight: 20,
    },
    wrapProfile: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 16,
    },
    nameText: {
        flex: 1,
        flexShrink: 1,
    },
    font: {
        fontSize: 14,
        fontFamily: Fonts.medium,
    },
});