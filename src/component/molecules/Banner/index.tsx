import { Fonts } from "@/utils/fonts";
import { StyleSheet, Text, View } from "react-native";

type tBanner = {
    title: string
    update?: string
}

export function Banner({ title, update }: tBanner) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>{title}</Text>
            {update && <View style={styles.wrap}>
                <Text style={styles.label}>Last Update Data : </Text>
                <Text style={styles.label}>{update}</Text>
            </View>}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#FFD54F',
        padding: 22,
        paddingBottom: 30,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 33
    },
    wrap: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    title: {
        fontSize: 30,
        fontFamily: Fonts.extraBold,
        marginBottom: 2
    },
    label: {
        fontSize: 14,
        fontFamily: Fonts.medium
    }
})

