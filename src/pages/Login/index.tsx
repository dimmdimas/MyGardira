import { Button, Gap } from "@/component/atoms";
import { FormInput, Header } from "@/component/molecules";
import { Eye, NoEye, Password, Person } from "@/image/icons";
import { logo, maskotLogin } from "@/image/illustrator";
import { router } from "expo-router";
import { useState } from "react";
import { Image, Platform, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Login() {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState("");

    return (
        <SafeAreaView style={styles.screen}>
            <View style={styles.logoWrap}>
                <Image source={logo} style={styles.logo} />
            </View>

            <Image
                source={maskotLogin}
                style={[
                    styles.maskotLogin,
                    Platform.OS === 'web' && styles.maskotWebOffset,
                ]}
            />

            <View style={styles.content}>
                <Header title="Login" />
                <Gap height={30} />

                <FormInput
                    title="Username / NIK / Email"
                    Icon={Person}
                    placeholder="Masukkan Username / NIK / Email"
                    value={identifier}
                    onChangeText={setIdentifier}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <FormInput
                    title="Password"
                    Icon={Password}
                    placeholder="Masukkan Password"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    isPassword
                    EyeOpenIcon={NoEye}     // opsional jika punya SVG mata terbuka
                    EyeClosedIcon={Eye} // opsional jika punya SVG mata tertutup
                />

                <Button
                    title="Login"
                    color="#1B998B"
                    onPress={() => router.replace('/home')}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#FFD54F'
    },
    logoWrap: {
        flexDirection: 'row',
        justifyContent: 'flex-end'
    },
    logo: {
        width: 104,
        height: 24,
        marginRight: 24,
        marginTop: 80
    },
    maskotLogin: {
        height: 600,
        width: 350,
    },
    maskotWebOffset: {
        marginTop: 100, // ubah angka ini (misal 40, 60, 80) sesuai seberapa turun di web
    },
    content: {
        flex: 1,
        backgroundColor: '#ffffff',
        borderTopStartRadius: 27,
        borderTopEndRadius: 27,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 40,
        position: 'absolute',
        bottom: 0,
        width: '100%',
    }
});