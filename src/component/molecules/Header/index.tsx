import { ArrowBack } from "@/component/atoms";
import { Fonts } from "@/utils/fonts";
import { Href, router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

interface iHeader {
    title: string;
    onBackPress?: () => void;     // opsional: custom aksi saat tombol back ditekan
    fallbackRoute?: Href;          // opsional: tujuan jika stack kosong (default '/')
    hideBackButton?: boolean;      // opsional: sembunyikan tombol back bila tidak perlu
}

export function Header({
    title,
    onBackPress,
    fallbackRoute = "/",
    hideBackButton = false,
}: iHeader) {
    const handleBack = () => {
        if (onBackPress) {
            onBackPress();
            return;
        }

        if (router.canGoBack()) {
            router.back();
        } else {
            router.navigate(fallbackRoute);
        }
    };

    return (
        <View style={styles.container}>
            {!hideBackButton && (
                <View style={styles.arrowBack}>
                    <ArrowBack onPress={handleBack} />
                </View>
            )}
            <Text style={styles.title}>{title}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        height: 40
    },
    arrowBack: {
        position: 'absolute',
        left: 0,
        zIndex: 1
    },
    title: {
        fontSize: 20,
        fontFamily: Fonts.semiBold
    }
});