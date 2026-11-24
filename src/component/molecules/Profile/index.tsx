import { Add } from "@/image/icons";
import { dummyProfile } from "@/image/illustrator";
import { Image, StyleSheet, View } from "react-native";

export function Profile() {
    return (
        <View style={styles.container}>
            <Image style={styles.profilePicture} source={dummyProfile} />
            <Add style={styles.addPicture} />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        height: 110,
        width: 110,
        borderRadius: 55,
        borderWidth: 4,
        borderColor: '#FFD54F',
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1,
    },
    profilePicture: {
        borderRadius: '50%',
        height: 100,
        width: 100
        
    },
    addPicture: {
        position: 'absolute',
        bottom: 0,
        right: 0
    }
})