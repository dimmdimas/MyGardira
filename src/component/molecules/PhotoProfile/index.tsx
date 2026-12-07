import { Add } from "@/image/icons";
import { dummyProfile } from "@/image/illustrator";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
    Image,
    ImageSourcePropType,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

interface iPhotoProfile {
    type?: "add" | "view";
    initialImage?: ImageSourcePropType;
    onChangeImage?: (uri: string) => void;
    name?: string;
    unit?: string;
}

export function PhotoProfile({
    type = "view",
    initialImage,
    onChangeImage,
    name,
    unit = "PPS Jateng",
}: iPhotoProfile) {
    const [selectedUri, setSelectedUri] = useState<string | null>(null);
    const isAdd = type === "add";

    useEffect(() => {
        setSelectedUri(null);
    }, [initialImage]);

    const handlePickImage = async () => {
        if (!isAdd) return;

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets[0]?.uri) {
            const uri = result.assets[0].uri;
            setSelectedUri(uri);
            onChangeImage?.(uri);
        }
    };

    const imageSource: ImageSourcePropType = selectedUri
        ? { uri: selectedUri }
        : initialImage ?? dummyProfile;

    return (
        <View style={styles.wrapper}>
            <Pressable
                onPress={handlePickImage}
                disabled={!isAdd}
                style={styles.container}
            >
                <Image source={imageSource} style={styles.profilePicture} />

                {isAdd && (
                    <View pointerEvents="none" style={styles.addPicture}>
                        <Add />
                    </View>
                )}
            </Pressable>

            {Boolean(name) && (
                <View style={styles.metaWrap}>
                    <Text style={styles.nameText}>{name}</Text>
                    {Boolean(unit) && <Text style={styles.unitText}>{unit}</Text>}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        alignItems: "center",
    },
    container: {
        height: 110,
        width: 110,
        borderRadius: 55,
        borderWidth: 4,
        borderColor: "#FFD54F",
        justifyContent: "center",
        alignItems: "center",
    },
    profilePicture: {
        height: 100,
        width: 100,
        borderRadius: 50,
    },
    addPicture: {
        position: "absolute",
        bottom: 0,
        right: 0,
    },
    metaWrap: {
        alignItems: "center",
        marginTop: 10,
        gap: 2,
    },
    nameText: {
        fontSize: 18,
        fontWeight: "700",
        color: "#1E1E20",
    },
    unitText: {
        fontSize: 13,
        color: "#6E6E73",
    },
});