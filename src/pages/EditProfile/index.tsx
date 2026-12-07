import { Button, Gap } from "@/component/atoms";
import { Banner, FormInput, PhotoProfile } from "@/component/molecules";
import { usePopup } from "@/component/molecules/AppPopup/AppPopup";
import { Eye, Mail, NoEye, Password, Person } from "@/image/icons";
import { supabase } from "@/utils/supabase";
import * as ImageManipulator from "expo-image-manipulator";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

async function uploadAvatarCompressed(
  photoUri: string,
  userId: string
): Promise<string> {
  const manipulated = await ImageManipulator.manipulateAsync(
    photoUri,
    [{ resize: { width: 512 } }],
    {
      compress: 0.75,
      format: ImageManipulator.SaveFormat.JPEG,
    }
  );

  const response = await fetch(manipulated.uri);
  if (!response.ok) {
    throw new Error("Gagal membaca file foto yang dikompres.");
  }

  const arrayBuffer = await response.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  if (bytes.byteLength <= 20) {
    throw new Error("Hasil kompresi foto kosong atau tidak valid.");
  }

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

export default function EditProfile() {
  const { showPopup } = usePopup();

  const [authUserId, setAuthUserId] = useState<string>("");
  const [nama, setNama] = useState<string>("");
  const [nik, setNik] = useState<string>("");
  const [role, setRole] = useState<string>("PPS Jateng");
  const [initialEmail, setInitialEmail] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [isEmailError, setIsEmailError] = useState<boolean>(false);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [cacheBust, setCacheBust] = useState<number>(() => Date.now());

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    async function loadInitialProfile() {
      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        const user = session?.user;
        if (sessionError || !user) {
          router.replace("/login");
          return;
        }

        const currentEmail = user.email ?? "";
        if (active) {
          setAuthUserId(user.id);
          setInitialEmail(currentEmail);
          setEmail(currentEmail);
        }

        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("nik, full_name, role, avatar_url")
          .eq("auth_user_id", user.id)
          .maybeSingle();

        if (!active) return;

        if (profileError) {
          showPopup({
            variant: "error",
            title: "Gagal Memuat Profil",
            message: profileError.message || "Tidak dapat memuat data profil.",
            primaryText: "Kembali",
            onPrimaryPress: () => router.back(),
          });
          return;
        }

        setNama(profileData?.full_name ?? "-");
        setNik(profileData?.nik ?? "-");
        if (profileData?.role) setRole(profileData.role);
        setAvatarUrl(profileData?.avatar_url ?? null);
        setCacheBust(Date.now());
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitialProfile();
    return () => {
      active = false;
    };
  }, [showPopup]);

  const handleSave = async () => {
    if (saving || loading) return;

    const cleanEmail = email.trim().toLowerCase();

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

    if (password.length > 0) {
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
    }

    const emailChanged = cleanEmail !== initialEmail.trim().toLowerCase();
    const passwordChanged = password.length > 0;
    const avatarChanged = Boolean(photoUri);

    if (!emailChanged && !passwordChanged && !avatarChanged) {
      showPopup({
        variant: "info",
        title: "Tidak Ada Perubahan",
        message: "Belum ada perubahan pada foto profil, email, maupun password.",
        primaryText: "OK",
      });
      return;
    }

    setSaving(true);
    try {
      if (avatarChanged && photoUri && authUserId) {
        const uploadedUrl = await uploadAvatarCompressed(photoUri, authUserId);
        const { error: updateProfileError } = await supabase
          .from("profiles")
          .update({ avatar_url: uploadedUrl })
          .eq("auth_user_id", authUserId);

        if (updateProfileError) {
          throw new Error(updateProfileError.message);
        }

        setAvatarUrl(uploadedUrl);
        setPhotoUri(null);
        setCacheBust(Date.now());
      }

      if (emailChanged || passwordChanged) {
        const authPayload: { email?: string; password?: string } = {};
        if (emailChanged) authPayload.email = cleanEmail;
        if (passwordChanged) authPayload.password = password;

        const { error: authError } = await supabase.auth.updateUser(authPayload);
        if (authError) {
          throw new Error(authError.message);
        }

        if (emailChanged) setInitialEmail(cleanEmail);
        setPassword("");
        setConfirmPassword("");
      }

      showPopup({
        variant: "success",
        title: "Berhasil",
        message: emailChanged
          ? "Perubahan disimpan. Silakan cek email baru jika diperlukan konfirmasi."
          : "Perubahan profil berhasil disimpan.",
        primaryText: "Selesai",
        onPrimaryPress: () => router.back(),
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan perubahan.";
      showPopup({
        variant: "error",
        title: "Gagal Menyimpan",
        message: msg,
        primaryText: "Coba Lagi",
      });
    } finally {
      setSaving(false);
    }
  };

  const initialAvatar = avatarUrl
    ? { uri: `${avatarUrl}${avatarUrl.includes("?") ? "&" : "?"}v=${cacheBust}` }
    : undefined;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Banner title="Edit Profile" />

          <View style={styles.content}>
            <View style={styles.avatarWrap}>
              <PhotoProfile
                type="add"
                initialImage={initialAvatar}
                onChangeImage={(uri) => setPhotoUri(uri)}
                name={loading ? "Memuat..." : nama}
                unit={role}
              />
            </View>

            <Gap height={25} />

            {/* Nama Lengkap (Disabled / Read-only) */}
            <View pointerEvents="none" style={styles.disabledBox}>
              <FormInput
                title="Nama Lengkap"
                Icon={Person}
                placeholder="Masukkan nama lengkap"
                value={loading ? "Memuat..." : nama}
                onChangeText={() => {}}
                editable={false}
              />
            </View>

            {/* NIK (Disabled / Read-only) */}
            <View pointerEvents="none" style={styles.disabledBox}>
              <FormInput
                title="NIK"
                Icon={Person}
                placeholder="Masukkan Nomor Induk Pegawai"
                keyboardType="numeric"
                value={loading ? "Memuat..." : nik}
                onChangeText={() => {}}
                editable={false}
              />
            </View>

            {/* Email (Editable) */}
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

            {/* Password Baru (Editable) */}
            <FormInput
              title="Password Baru"
              Icon={Password}
              placeholder="Kosongkan jika tidak diganti"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              EyeOpenIcon={NoEye}
              EyeClosedIcon={Eye}
              isPassword
            />

            {/* Confirm Password (Editable) */}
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

            <Gap height={8} />

            <Button
              title={saving ? "Menyimpan..." : "Simpan"}
              color="#1B998B"
              onPress={handleSave}
              disabled={saving || loading}
            />
            <Gap height={10} />
            <Button
              title="Batal"
              color="#F9F9F9"
              onPress={() => router.back()}
              disabled={saving}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  content: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  avatarWrap: {
    alignItems: "center",
  },
  disabledBox: {
    opacity: 0.6,
  },
});