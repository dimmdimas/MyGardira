import { Button, Gap } from "@/component/atoms";
import { FormInput, PhotoProfile } from "@/component/molecules";
import { usePopup } from "@/component/molecules/AppPopup/AppPopup";
import { Header } from "@/component/molecules/Header";
import { Eye, Mail, NoEye, Password, Person } from "@/image/icons";
import { logo, maskotRegister } from "@/image/illustrator";
import { Colors } from "@/utils/colors";
import { supabase } from "@/utils/supabase";
import * as ImageManipulator from "expo-image-manipulator";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const HEADER_HEIGHT = 250;

function isValidEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

async function uploadAvatarIfNeeded(photoUri: string | null, userId: string): Promise<string | null> {
    if (!photoUri) return null;

    // 1. Resize & kompres gambar (lebih ringan & konsisten di Web & Native)
    const manipulated = await ImageManipulator.manipulateAsync(
        photoUri,
        [{ resize: { width: 512 } }], // tinggi menyesuaikan rasio asli
        {
            compress: 0.75,
            format: ImageManipulator.SaveFormat.JPEG,
        }
    );

    // 2. Baca hasil kompresi menjadi bytes biner
    const response = await fetch(manipulated.uri);
    if (!response.ok) {
        throw new Error("Gagal membaca file foto yang dikompres.");
    }

    const arrayBuffer = await response.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    if (bytes.byteLength <= 20) {
        throw new Error("Hasil kompresi foto kosong atau tidak valid.");
    }

    // 3. Upload ke bucket avatars sebagai JPEG
    const filePath = `${userId}/${Date.now()}.jpg`;

    const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, bytes, {
            contentType: "image/jpeg",
            upsert: true,
        });

    if (uploadError) {
        throw new Error(uploadError.message);
    }

    const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
    return data.publicUrl;
}

export default function Register() {
    const router = useRouter();
    const { showPopup } = usePopup();

    const [nama, setNama] = useState("");
    const [nik, setNik] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isEmailError, setIsEmailError] = useState(false);
    const [photoUri, setPhotoUri] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleRegister = async () => {
        if (isSubmitting) return;

        const cleanNama = nama.trim();
        const cleanNik = nik.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanNama) {
            showPopup({
                variant: "warning",
                title: "Data Belum Lengkap",
                message: "Nama lengkap wajib diisi!",
                primaryText: "Mengerti",
            });
            return;
        }

        if (!cleanNik || !/^\d+$/.test(cleanNik)) {
            showPopup({
                variant: "warning",
                title: "Data Belum Valid",
                message: "NIK wajib diisi dan harus berupa angka!",
                primaryText: "Mengerti",
            });
            return;
        }

        if (!cleanEmail || !isValidEmail(cleanEmail)) {
            setIsEmailError(true);
            showPopup({
                variant: "warning",
                title: "Format Email Tidak Valid",
                message: "Masukkan alamat email yang valid lalu coba lagi.",
                primaryText: "Mengerti",
            });
            return;
        }

        if (password.length < 6) {
            showPopup({
                variant: "warning",
                title: "Password Terlalu Pendek",
                message: "Password minimal 6 karakter!",
                primaryText: "Mengerti",
            });
            return;
        }

        if (password !== confirmPassword) {
            showPopup({
                variant: "warning",
                title: "Password Tidak Sama",
                message: "Konfirmasi password tidak cocok dengan password Anda.",
                primaryText: "Mengerti",
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const { data, error } = await supabase.auth.signUp({
                email: cleanEmail,
                password,
                options: {
                    data: {
                        nik: cleanNik,
                        full_name: cleanNama,
                        role: "user",
                    },
                },
            });

            if (error) {
                setIsSubmitting(false);
                showPopup({
                    variant: "error",
                    title: "Gagal Mendaftar",
                    message:
                        error.message ||
                        "Terjadi kendala saat membuat akun. Periksa data Anda lalu coba lagi.",
                    primaryText: "Coba Lagi",
                });
                return;
            }

            if (photoUri && data.user?.id) {
                try {
                    const avatarUrl = await uploadAvatarIfNeeded(photoUri, data.user.id);
                    if (avatarUrl) {
                        const { error: updateError } = await supabase
                            .from("profiles")
                            .upsert(
                                {
                                    auth_user_id: data.user.id,
                                    full_name: cleanNama,
                                    nik: cleanNik,
                                    role: "user",
                                    avatar_url: avatarUrl,
                                },
                                { onConflict: "auth_user_id" }
                            );

                        if (updateError) {
                            throw new Error(updateError.message);
                        }
                    }
                } catch (uploadErr: any) {
                    setIsSubmitting(false);
                    console.error("Upload avatar gagal:", uploadErr);
                    showPopup({
                        variant: "warning",
                        title: "Foto Gagal Diunggah",
                        message:
                            uploadErr?.message ||
                            "Akun Anda sudah terdaftar, tetapi foto profil gagal diunggah. Anda dapat mengunggahnya kembali nanti.",
                        primaryText: "Lanjutkan",
                        onPrimaryPress: () => router.replace("/(tabs)/home"),
                    });
                    return;
                }
            }

            setIsSubmitting(false);
            showPopup({
                variant: "success",
                title: "Registrasi Berhasil",
                message: "Akun Anda berhasil dibuat.",
                primaryText: "Lanjutkan",
                onPrimaryPress: () => router.replace("/(tabs)/home"),
            });
        } catch {
            setIsSubmitting(false);
            showPopup({
                variant: "error",
                title: "Koneksi Bermasalah",
                message:
                    "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.",
                primaryText: "Coba Lagi",
            });
        }
    };

    return (
        <View style={styles.screen}>
            {/* 1. Background kuning + Logo & Maskot (DIAM / tidak ikut scroll) */}
            <SafeAreaView edges={["top"]} style={styles.fixedHeader}>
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
                <View style={styles.topSpacer} pointerEvents="none" />

                <View style={styles.content}>
                    <Header title="Register" />

                    <Gap height={30} />

                    {/* Profile */}
                    <View style={styles.avatarWrap}>
                        <PhotoProfile
                            type="add"
                            onChangeImage={(uri) => {
                                console.log("HASIL onChangeImage:", uri);
                                setPhotoUri(uri);
                            }}
                        />
                    </View>

                    <Gap height={25} />

                    {/* Nama Lengkap */}
                    <FormInput
                        title="Nama Lengkap"
                        Icon={Person}
                        placeholder="Masukkan nama lengkap"
                        value={nama}
                        onChangeText={setNama}
                    />

                    {/* NIK */}
                    <FormInput
                        title="NIK"
                        Icon={Person}
                        placeholder="Masukkan Nomor Induk Pegawai"
                        keyboardType="numeric"
                        value={nik}
                        onChangeText={setNik}
                    />

                    {/* Email */}
                    <FormInput
                        title="Email"
                        Icon={Mail}
                        placeholder="100000@adira.co.id"
                        keyboardType="email-address"
                        autoCapitalize="none"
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
                        EyeOpenIcon={NoEye}
                        EyeClosedIcon={Eye}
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
                        EyeOpenIcon={NoEye}
                        EyeClosedIcon={Eye}
                        isPassword
                    />

                    <Button
                        title={isSubmitting ? "Loading..." : "Daftar"}
                        color="#1B998B"
                        onPress={handleRegister}
                    />
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: "#FFD54F",
    },
    fixedHeader: {
        ...StyleSheet.absoluteFill,
        backgroundColor: "#FFD54F",
        zIndex: 0,
    },
    imgWrap: {
        flexDirection: "row",
        paddingHorizontal: 37,
        justifyContent: "space-between",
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
        backgroundColor: "transparent",
        zIndex: 1,
        elevation: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    topSpacer: {
        height: HEADER_HEIGHT,
    },
    avatarWrap: {
        alignItems: "center",
    },
    content: {
        flex: 1,
        backgroundColor: Colors.surface.background,
        borderTopStartRadius: 27,
        borderTopEndRadius: 27,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 40,
    },
});