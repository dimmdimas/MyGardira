import { Gap } from "@/component/atoms";
import { CardProfile } from "@/component/molecules";
import { usePopup } from "@/component/molecules/AppPopup/AppPopup";
import { Colors } from "@/utils/colors";
import { Fonts } from "@/utils/fonts";
import { ParsedPpdRow, parsePpdExcelBuffer } from "@/utils/ppdExcelParser";
import { isPrivilegedRole } from "@/utils/role";
import { supabase } from "@/utils/supabase";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Platform,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface UserProfile {
    id: number;
    auth_user_id: string;
    nik: string | null;
    full_name: string | null;
    role: string | null;
    avatar_url: string | null;
}

const UPSERT_CHUNK_SIZE = 200;
const CACHE_TTL_MS = 30_000;

export function AdminDashboardPage() {
    const { showPopup } = usePopup();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [latestDate, setLatestDate] = useState<string>("-");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
    const [previewRows, setPreviewRows] = useState<ParsedPpdRow[]>([]);
    const [detectedPeriod, setDetectedPeriod] = useState<string | null>(null);
    const [mismatchMonths, setMismatchMonths] = useState<string[]>([]);
    const [uploading, setUploading] = useState(false);

    const hasLoadedOnce = useRef(false);
    const isFetchingRef = useRef(false);
    const lastFetchAtRef = useRef(0);

    const fetchAdminData = useCallback(
        async (isRefresh = false, force = false) => {
            if (isFetchingRef.current) return;

            const nowMs = Date.now();
            if (
                !isRefresh &&
                !force &&
                hasLoadedOnce.current &&
                nowMs - lastFetchAtRef.current < CACHE_TTL_MS
            ) {
                return;
            }

            isFetchingRef.current = true;
            try {
                if (isRefresh) {
                    setRefreshing(true);
                } else if (!hasLoadedOnce.current) {
                    setLoading(true);
                }

                const {
                    data: { session },
                    error: authError,
                } = await supabase.auth.getSession();

                const user = session?.user;
                if (authError || !user) {
                    router.replace("/login");
                    return;
                }

                const { data: profileData, error: profileError } = await supabase
                    .from("profiles")
                    .select("id, auth_user_id, nik, full_name, role, avatar_url")
                    .eq("auth_user_id", user.id)
                    .maybeSingle();

                if (profileError) {
                    showPopup({
                        variant: "error",
                        title: "Gagal Memuat Profil",
                        message: profileError.message || "Data profil tidak dapat dimuat.",
                        primaryText: "Coba Lagi",
                    });
                    return;
                }

                setProfile(profileData);

                if (!isPrivilegedRole(profileData?.role)) {
                    router.replace("/(tabs)/home");
                    return;
                }

                const { data: latestRow } = await supabase
                    .from("result_ppd")
                    .select("tgl_ppd")
                    .order("tgl_ppd", { ascending: false })
                    .limit(1)
                    .maybeSingle();

                setLatestDate(latestRow?.tgl_ppd ?? "-");

                hasLoadedOnce.current = true;
                lastFetchAtRef.current = Date.now();
            } catch {
                showPopup({
                    variant: "error",
                    title: "Koneksi Bermasalah",
                    message: "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.",
                    primaryText: "Coba Lagi",
                });
            } finally {
                isFetchingRef.current = false;
                setLoading(false);
                setRefreshing(false);
            }
        },
        [showPopup]
    );

    useFocusEffect(
        useCallback(() => {
            fetchAdminData(false, false);
        }, [fetchAdminData])
    );

    const previewSummary = useMemo(() => {
        if (previewRows.length === 0) {
            return {
                totalMcy: 0,
                totalCar: 0,
                dateRangeText: "-",
            };
        }

        let totalMcy = 0;
        let totalCar = 0;
        const uniqueDates = new Set<string>();

        for (const row of previewRows) {
            totalMcy += row.mcy ?? 0;
            totalCar += row.car ?? 0;
            if (row.tgl_ppd) {
                uniqueDates.add(row.tgl_ppd);
            }
        }

        const sortedDates = Array.from(uniqueDates).sort();
        const minDate = sortedDates[0] ?? "-";
        const maxDate = sortedDates[sortedDates.length - 1] ?? "-";
        const dateRangeText =
            sortedDates.length <= 1 || minDate === maxDate
                ? minDate
                : `${minDate} s/d ${maxDate}`;

        return {
            totalMcy,
            totalCar,
            dateRangeText,
        };
    }, [previewRows]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.replace("/login");
    };

    const handlePickFile = async () => {
        const result = await DocumentPicker.getDocumentAsync({
            type: [
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "application/vnd.ms-excel",
                "text/csv",
                "*/*",
            ],
            copyToCacheDirectory: true,
        });

        if (result.canceled || !result.assets?.[0]) return;

        const asset = result.assets[0];
        setSelectedFileName(asset.name);

        try {
            let buffer: ArrayBuffer;
            if (Platform.OS === "web" && asset.file) {
                buffer = await asset.file.arrayBuffer();
            } else {
                const res = await fetch(asset.uri);
                buffer = await res.arrayBuffer();
            }

            const parsed = parsePpdExcelBuffer(buffer);
            setPreviewRows(parsed.rows);
            setDetectedPeriod(parsed.detectedYearMonth);
            setMismatchMonths(parsed.mismatchMonths);

            if (parsed.rows.length === 0) {
                showPopup({
                    variant: "error",
                    title: "Data Tidak Terbaca",
                    message: "Pastikan file memiliki kolom NIK, tanggal PPD, MCY, dan CAR yang valid.",
                    primaryText: "OK",
                });
            }
        } catch (err) {
            console.error("ADMIN_PICK_FILE_ERROR:", err);
            const message =
                err instanceof Error
                    ? err.message
                    : String(err) || "File Excel/CSV tidak bisa diproses.";

            showPopup({
                variant: "error",
                title: "Gagal Membaca File",
                message,
                primaryText: "OK",
            });
        }
    };

    const handleSaveReport = async () => {
        if (previewRows.length === 0) return;

        setUploading(true);
        try {
            const nowIso = new Date().toISOString();
            const payload = previewRows.map((row) => ({
                ...row,
                updated_at: nowIso,
            }));

            for (let i = 0; i < payload.length; i += UPSERT_CHUNK_SIZE) {
                const chunk = payload.slice(i, i + UPSERT_CHUNK_SIZE);
                const { error } = await supabase
                    .from("result_ppd")
                    .upsert(chunk, { onConflict: "nik,tgl_ppd" });

                if (error) {
                    showPopup({
                        variant: "error",
                        title: "Upload Gagal",
                        message: error.message,
                        primaryText: "Tutup",
                    });
                    return;
                }
            }

            showPopup({
                variant: "success",
                title: "Laporan Tersimpan",
                message: `${payload.length} baris PPD (periode ${detectedPeriod ?? "-"} · ${previewSummary.dateRangeText}) berhasil disimpan.`,
                primaryText: "OK",
            });

            setSelectedFileName(null);
            setPreviewRows([]);
            setDetectedPeriod(null);
            setMismatchMonths([]);
            await fetchAdminData(false, true);
        } finally {
            setUploading(false);
        }
    };

    const handleDownloadPptDraft = () => {
        showPopup({
            variant: "info",
            title: "PPT Masih Proses Desain",
            message:
                "Template PPT sedang dalam tahap desain. Tombol ini akan dihubungkan ke generator PPT setelah desain final.",
            primaryText: "Mengerti",
        });
    };

    const normalizedRole = (profile?.role ?? "admin").trim().toLowerCase();
    const roleLabel = normalizedRole.toUpperCase();
    const unitTag =
        normalizedRole === "developer"
            ? "[DEV]"
            : normalizedRole === "admin"
              ? "OSH-Jtg"
              : "";

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchAdminData(true, true)}
                    />
                }
            >
                <CardProfile
                    name={loading ? "Memuat..." : profile?.full_name ?? "-"}
                    update={latestDate}
                    rankMcy={0}
                    rankCar={0}
                    avatar={profile?.avatar_url ? { uri: profile.avatar_url } : undefined}
                    showRank={false}
                />

                <View style={styles.container}>
                    <Gap height={16} />

                    <View style={styles.topActionRow}>
                        <View style={styles.adminPill}>
                            <Ionicons name="shield-checkmark" size={16} color="#F7C91B" />
                            <Text style={styles.adminPillText} numberOfLines={1}>
                                {[roleLabel, `NIK ${profile?.nik ?? "-"}`, unitTag]
                                    .filter(Boolean)
                                    .join(" · ")}
                            </Text>
                        </View>

                        <Pressable
                            style={({ pressed }) => [
                                styles.logoutPill,
                                pressed && styles.buttonPressed,
                            ]}
                            onPress={handleSignOut}
                        >
                            <Ionicons name="log-out-outline" size={16} color="#111111" />
                            <Text style={styles.logoutPillText}>Keluar</Text>
                        </Pressable>
                    </View>

                    <Gap height={16} />

                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Upload File Laporan PPD</Text>
                        <Text style={styles.caption}>
                            Mendukung .xlsx, .xls, dan .csv. Periode laporan dibaca otomatis dari
                            kolom tanggal di dalam file.
                        </Text>

                        <Pressable
                            style={({ pressed }) => [
                                styles.darkButton,
                                pressed && styles.buttonPressed,
                            ]}
                            onPress={handlePickFile}
                        >
                            <Text style={styles.darkButtonText} numberOfLines={1}>
                                {selectedFileName ? `File: ${selectedFileName}` : "Pilih File Laporan"}
                            </Text>
                        </Pressable>

                        {previewRows.length > 0 && (
                            <View style={styles.previewBox}>
                                <Text style={styles.previewText}>
                                    Periode terdeteksi: {detectedPeriod ?? "-"} ({previewSummary.dateRangeText})
                                </Text>
                                <Text style={styles.previewSub}>
                                    PPD Motor (MCY): {previewSummary.totalMcy} | PPD Mobil (CAR):{" "}
                                    {previewSummary.totalCar}
                                </Text>

                                {mismatchMonths.length > 0 && (
                                    <Text style={styles.warnText}>
                                        Peringatan: ada tanggal di luar periode utama (
                                        {mismatchMonths.join(", ")}).
                                    </Text>
                                )}

                                {uploading ? (
                                    <ActivityIndicator color="#111111" style={{ marginTop: 4 }} />
                                ) : (
                                    <Pressable
                                        style={({ pressed }) => [
                                            styles.yellowButton,
                                            pressed && styles.buttonPressed,
                                        ]}
                                        onPress={handleSaveReport}
                                    >
                                        <Text style={styles.yellowButtonText}>
                                            Simpan ke result_ppd
                                        </Text>
                                    </Pressable>
                                )}
                            </View>
                        )}
                    </View>

                    <Gap height={16} />

                    <View style={styles.card}>
                        <View style={styles.rowBetween}>
                            <Text style={styles.cardTitle}>Export Presentasi PPT</Text>
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>Proses Desain</Text>
                            </View>
                        </View>
                        <Text style={styles.caption}>
                            Desain PPT masih berjalan. Gunakan sementara untuk cek status rilis
                            atau pantau data di Leaderboard.
                        </Text>
                        <Pressable
                            style={({ pressed }) => [
                                styles.yellowButton,
                                pressed && styles.buttonPressed,
                            ]}
                            onPress={handleDownloadPptDraft}
                        >
                            <Text style={styles.yellowButtonText}>Download PPT (Draft)</Text>
                        </Pressable>
                    </View>

                    <Gap height={16} />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

export default AdminDashboardPage;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 120,
    },
    container: {
        paddingHorizontal: 26,
    },
    topActionRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
    },
    adminPill: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#111111",
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 999,
    },
    adminPillText: {
        flexShrink: 1,
        fontSize: 12,
        fontFamily: Fonts.bold,
        color: "#F7C91B",
    },
    logoutPill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        backgroundColor: "#FFFFFF",
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 999,
    },
    logoutPillText: {
        fontSize: 13,
        fontFamily: Fonts.bold,
        color: "#111111",
    },
    card: {
        backgroundColor: Colors.surface.background,
        borderRadius: 20,
        paddingVertical: 20,
        paddingHorizontal: 20,
        gap: 12,
    },
    cardTitle: {
        fontSize: 17,
        fontFamily: Fonts.bold,
        color: Colors.text.primary,
    },
    caption: {
        fontSize: 13,
        fontFamily: Fonts.medium,
        color: Colors.text.secondary ?? "#6E6E73",
        lineHeight: 20,
    },
    darkButton: {
        marginTop: 4,
        backgroundColor: "#111111",
        borderRadius: 14,
        paddingVertical: 16,
        paddingHorizontal: 16,
        alignItems: "center",
        justifyContent: "center",
    },
    darkButtonText: {
        fontSize: 14,
        fontFamily: Fonts.bold,
        color: "#FFFFFF",
    },
    yellowButton: {
        marginTop: 4,
        backgroundColor: "#FFD426",
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: "#111111",
        paddingVertical: 15,
        paddingHorizontal: 16,
        alignItems: "center",
        justifyContent: "center",
    },
    yellowButtonText: {
        fontSize: 14,
        fontFamily: Fonts.bold,
        color: "#111111",
    },
    buttonPressed: {
        opacity: 0.85,
    },
    rowBetween: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8,
    },
    badge: {
        backgroundColor: "#FEF3C7",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 999,
    },
    badgeText: {
        fontSize: 12,
        fontFamily: Fonts.bold,
        color: "#92400E",
    },
    previewBox: {
        backgroundColor: "#F8FAFC",
        borderRadius: 12,
        padding: 12,
        gap: 8,
    },
    previewText: {
        fontSize: 13,
        fontFamily: Fonts.bold,
        color: "#1E1E1E",
    },
    previewSub: {
        fontSize: 12,
        fontFamily: Fonts.medium,
        color: "#475569",
    },
    warnText: {
        fontSize: 12,
        fontFamily: Fonts.bold,
        color: "#B45309",
    },
});