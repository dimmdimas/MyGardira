import { Button, Gap } from "@/component/atoms";
import { FormInput, Profile } from "@/component/molecules";
import { Header } from "@/component/molecules/Header";
import { Eye, Mail, NoEye, Password, Person } from "@/image/icons";
import { logo, maskotRegister } from "@/image/illustrator";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const HEADER_HEIGHT = 250; // sesuaikan tinggi ruang awal untuk logo & maskot

export default function Login() {
    const [nama, setNama] = useState('');
    const [nik, setNik] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isEmailError, setIsEmailError] = useState(false);

    return (
        <View style={styles.screen}>
            {/* 1. Background kuning + Logo & Maskot (DIAM / tidak ikut scroll) */}
            <SafeAreaView edges={['top']} style={styles.fixedHeader}>
                <View style={styles.imgWrap}>
                    <Image source={logo} style={styles.logo} />
                    <Image source={maskotRegister} style={styles.maskot} />
                </View>
            </SafeAreaView>

            {/* 2. ScrollView di atasnya: bagian putih saja yang naik menutupi logo & maskot */}
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* Ruang kosong transparan agar saat awal posisi card putih pas di bawah */}
                <View style={styles.topSpacer} pointerEvents="none" />

                <View style={styles.content}>
                    <Header title="Register"/>

                    <Gap height={30} />

                    {/* Profile */}
                    <View style={styles.avatarWrap}>
                        <Profile />
                    </View>

                    <Gap height={25} />

                    {/* Nama Lengkap */}
                    <FormInput
                        title='Nama Lengkap'
                        Icon={Person}
                        placeholder="Masukkan nama lengkap"
                        value={nama}
                        onChangeText={setNama}
                    />

                    {/* NIK */}
                    <FormInput
                        title='NIK'
                        Icon={Person}
                        placeholder="Masukkan Nomor Induk Pegawai"
                        value={nik}
                        onChangeText={setNik}
                    />

                    {/* Email */}
                    <FormInput
                        title="Email"
                        Icon={Mail}
                        placeholder="100000@adira.co.id"
                        keyboardType='email-address'
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            setIsEmailError(false);
                        }}
                        error={isEmailError}
                        errorMessage="Format email tidak valid"
                    />

                    {/* Password */}
                    <FormInput
                        title="Password"
                        Icon={Password}
                        placeholder="Masukkan Password"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                        EyeOpenIcon={NoEye}     // opsional jika punya SVG mata terbuka
                        EyeClosedIcon={Eye} // opsional jika punya SVG mata tertutup
                        isPassword
                    />

                    {/* Confirm Password */}
                    <FormInput
                        title="Confirm Password"
                        Icon={Password}
                        placeholder="Masukkan Password kembali"
                        secureTextEntry
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        EyeOpenIcon={NoEye}     // opsional jika punya SVG mata terbuka
                        EyeClosedIcon={Eye} // opsional jika punya SVG mata tertutup
                        isPassword
                    />

                    <Button
                        title="Daftar"
                        color="#1B998B"
                        onPress={() => { }}
                    />
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: '#FFD54F',
    },
    fixedHeader: {
        ...StyleSheet.absoluteFill,
        backgroundColor: '#FFD54F',
    },
    imgWrap: {
        flexDirection: 'row',
        paddingHorizontal: 37,
        justifyContent: 'space-between',
    },
    logo: {
        height: 24,
        width: 104,
        marginTop: 40,
    },
    maskot: {
        height: 272,
        width: 275,
    },
    scrollView: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    scrollContent: {
        flexGrow: 1,
    },
    topSpacer: {
        height: HEADER_HEIGHT,
    },
    avatarWrap: {
        alignItems: 'center'
    },
    content: {
        flex: 1,
        backgroundColor: '#ffffff',
        borderTopStartRadius: 27,
        borderTopEndRadius: 27,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 40,
    },
});