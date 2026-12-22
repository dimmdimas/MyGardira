import { Button, Gap } from "@/component/atoms";
import { Banner, FormInput, PhotoProfile } from "@/component/molecules";
import { usePopup } from "@/component/molecules/AppPopup/AppPopup";
import { Eye, Mail, NoEye, Password, Person } from "@/image/icons";
import { supabase } from "@/utils/supabase";
import * as FileSystem from "expo-file-system/legacy";
import * as ImageManipulator from "expo-image-manipulator";
import { router } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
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

function base64ToUint8Array(base64: string): Uint8Array {
  const cleaned = base64.replace(/^data:.*;base64,/, "");
  const binaryString = atob(cleaned);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function uriToBytes(uri: string): Promise<Uint8Array> {
  const trimmed = uri.trim();

  if (Platform.OS !== "web" && (trimmed.startsWith("file://") || trimmed.startsWith("content://"))) {
    const info = await FileSystem.getInfoAsync(trimmed);
    if (!info.exists) {
      throw new Error("File foto tidak ditemukan di penyimpanan lokal.");
    }

    const base64 = await FileSystem.readAsStringAsync(trimmed, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const bytes = base64ToUint8Array(base64);
    if (bytes.byteLength <= 20) {
      throw new Error("Hasil baca foto kosong atau tidak valid.");
    }
    return bytes;
  }

  const response = await fetch(trimmed);
  if (!response.ok) {
    throw new Error(`Gagal membaca file foto (HTTP ${response.status}).`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  if (bytes.byteLength <= 20) {
    throw new Error("Hasil baca foto kosong atau tidak valid.");
  }

  return bytes;
}

async function uploadAvatarCompressed(
  photoUri: string,
  userId: string
): Promise<string> {
  let targetUri = photoUri;

  try {
    const manipulated = await ImageManipulator.manipulateAsync(
      photoUri,
      [{ resize: { width: 512 } }],
      {
        compress: 0.75,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );
    if (manipulated?.uri) {
      targetUri = manipulated.uri;
    }
  } catch (manipErr) {
    console.warn("ImageManipulator fallback ke URI asli:", manipErr);
  }

  let bytes: Uint8Array;
  try {
    bytes = await uriToBytes(targetUri);
  } catch (readErr) {
    if (targetUri !== photoUri) {
      console.warn("Baca hasil kompresi gagal, coba URI asli:", readErr);
      bytes = await uriToBytes(photoUri);
    } else {
      throw readErr;
    }
  }

  const filePath = `${userId}/${Date.now()}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, bytes, {
      contentType: "image/jpeg",
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Upload avatar gagal: ${uploadError.message}`);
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

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/profile");
    }
  }, []);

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
            onPrimaryPress: handleBack,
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
  }, [handleBack, showPopup]);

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

      if (emailChanged) {
        const { data, error: fnErr } = await supabase.functions.invoke(
          "change-email",
          {
            body: { newEmail: cleanEmail },
          }
        );

        if (fnErr || data?.error) {
          throw new Error(
            data?.error || fnErr?.message || "Gagal memperbarui email."
          );
        }

        await supabase.auth.refreshSession();
        setInitialEmail(cleanEmail);
      }

      if (passwordChanged) {
        const { error: passErr } = await supabase.auth.updateUser({
          password,
        });
        if (passErr) {
          throw new Error(passErr.message);
        }
      }

      if (emailChanged || passwordChanged) {
        setPassword("");
        setConfirmPassword("");
      }

      showPopup({
        variant: "success",
        title: "Berhasil",
        message: "Perubahan profil berhasil disimpan.",
        primaryText: "Selesai",
        onPrimaryPress: handleBack,
      });
    } catch (err: unknown) {
      console.error("EDIT_PROFILE_SAVE_ERROR:", err);
      const msg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan perubahan.";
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

  const activeAvatarSource = useMemo(() => {
    if (photoUri) {
      return { uri: photoUri };
    }
    if (!avatarUrl) {
      return undefined;
    }
    return {
      uri: `${avatarUrl}${avatarUrl.includes("?") ? "&" : "?"}v=${cacheBust}`,
    };
  }, [avatarUrl, cacheBust, photoUri]);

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
                key={photoUri ?? avatarUrl ?? "default-avatar"}
                type="add"
                initialImage={activeAvatarSource}
                onChangeImage={(uri) => {
                  setPhotoUri(uri || null);
                }}
                name={loading ? "Memuat..." : nama}
                unit={role}
              />
            </View>

            <Gap height={25} />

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
              onPress={handleBack}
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