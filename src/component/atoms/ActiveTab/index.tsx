import { Fonts } from "@/utils/fonts";
import { Pressable, StyleSheet, Text } from "react-native";

type Props = {
    label: string;
    active: boolean;
    onPress: () => void;
}

export function ActiveTab({ label, active, onPress }: Props) {
    return (
        <Pressable
            onPress={onPress}
            style={[styles.wrap, active && styles.wrapActive]}
        >
            <Text
                style={[styles.label, active && styles.labelActive]}
            >{label}</Text>

        </Pressable>
    )
}

const styles = StyleSheet.create({
    wrap: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center'
    },
    wrapActive: {
        backgroundColor: '#1E1E20',
    },
    label: {
        fontSize: 15,
        fontFamily: Fonts.bold,
        letterSpacing: 0.6,
        color: '#1E1E20',
    },
    labelActive: {
        color: '#FFFFFF',
    }
})

