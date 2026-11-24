import { arrowBack } from "@/image/icons";
import { Image, StyleSheet, TouchableOpacity } from "react-native";

interface iArrowBack {
    onPress: () => void
}

export function ArrowBack({onPress}: iArrowBack) {
    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <Image source={arrowBack} />
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container : {
        backgroundColor: '#0B2A6F',
        height: 40,
        width: 40,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    }
})