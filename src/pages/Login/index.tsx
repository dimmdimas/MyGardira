import { Button, Gap } from "@/component/atoms";
import { FormInput, Header } from "@/component/molecules";
import { usePopup } from "@/component/molecules/AppPopup/AppPopup";
import { Eye, NoEye, Password, Person } from "@/image/icons";
import { logo, maskotLogin } from "@/image/illustrator";
import { Colors } from "@/utils/colors";
import { supabase } from "@/utils/supabase";
import { router } from "expo-router";
import { useState } from "react";
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Login() {
    const { showPopup } = usePopup();
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        const cleanIdentifier = identifier.trim();
        const cleanPassword = password;

        if (!cleanIdentifier || !cleanPassword) {
            showPopup({
                variant: "warning",
                title: "Data Belum Lengkap",
                message: "Masukkan NIK atau Email serta Password terlebih dahulu.",
                primaryText: "Mengerti",
            });
            return;
        }

        try {
            setLoading(true);
            let loginEmail = cleanIdentifier.toLowerCase();

            // Jika input bukan email (tidak ada '@'), anggap sebagai NIK
            if (!loginEmail.includes("@")) {
                const { data: resolvedEmail, error: rpcError } = await supabase.rpc(
                    "get_email_by_nik",
                    { p_nik: cleanIdentifier }
                );

                if (rpcError || !resolvedEmail) {
                    showPopup({
                        variant: "error",
                        title: "NIK Tidak Ditemukan",
                        message: "NIK belum terdaftar atau tidak terhubung dengan akun.",
                        primaryText: "Coba Lagi",
                    });
                    return;
                }

                loginEmail = resolvedEmail;
            }

            const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
                email: loginEmail,
                password: cleanPassword,
            });

            if (signInError || !signInData.user) {
                showPopup({
                    variant: "error",
                    title: "Login Gagal",
                    message: "NIK/Email atau password salah.",
                    primaryText: "Coba Lagi",
                });
                return;
            }

            // Cek role di profiles berdasarkan auth_user_id
            const { data: profileData, error: profileError } = await supabase
                .from("profiles")
                .select("role")
                .eq("auth_user_id", signInData.user.id)
                .maybeSingle();

            if (profileError) {
                console.error("Gagal membaca role profile:", profileError.message);
            }

            const normalizedRole = profileData?.role?.trim().toLowerCase();

            if (normalizedRole === "admin") {
                router.replace("/admin");
            } else {
                router.replace("/(tabs)/home");
            }
        } catch {
            showPopup({
                variant: "error",
                title: "Koneksi Bermasalah",
                message: "Tidak dapat terhubung ke server.",
                primaryText: "Coba Lagi",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.screen} edges={["top"]}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                >
                    <View style={styles.logoWrap}>
                        <Image source={logo} style={styles.logo} />
                    </View>

                    <Image
                        source={maskotLogin}
                        style={[
                            styles.maskotLogin,
                            Platform.OS === "web" && styles.maskotWebOffset,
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
                            EyeOpenIcon={NoEye}
                            EyeClosedIcon={Eye}
                        />

                        <Button
                            title={loading ? "Loading..." : "Login"}
                            color="#1B998B"
                            onPress={handleLogin}
                        />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: Colors.brand.primary,
    },
    flex: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: "flex-end",
    },
    logoWrap: {
        flexDirection: "row",
        justifyContent: "flex-end",
    },
    logo: {
        width: 104,
        height: 24,
        marginRight: 24,
        marginTop: 8,
    },
    maskotLogin: {
        height: 600,
        width: 350,
        marginTop: 50,
    },
    maskotWebOffset: {
        marginTop: 60,
    },
    content: {
        backgroundColor: Colors.surface.background,
        borderTopStartRadius: 27,
        borderTopEndRadius: 27,
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 40,
        marginTop: -260,
        width: "100%",
    },
});