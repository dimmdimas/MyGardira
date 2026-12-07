import { ActiveTab } from "@/component/atoms";
import { StyleSheet, View } from "react-native";

export type Label = "mcy" | "car"

type Props = {
    value: Label;
    onChange: (next: Label) => void
}

export function CategoryTabs({ value, onChange }: Props) {
    return (
        <View style={styles.container}>
            <ActiveTab
                label="MCY"
                active={value === 'mcy'}
                onPress={() => onChange('mcy')}
            />
            <ActiveTab
                label="CAR"
                active={value === 'car'}
                onPress={() => onChange('car')}
            />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: '#FFD53D',
        borderRadius: 999,
        padding: 4,
    }
})