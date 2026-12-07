import { CardAchievement, CardProfile, Chart, ValueBox } from "@/component/molecules";
import { usePopup } from "@/component/molecules/AppPopup/AppPopup";
import { Colors } from "@/utils/colors";
import { Fonts } from "@/utils/fonts";
import {
    calculateMonthlyIncentiveComparison,
    formatRupiah,
    getPreviousYearMonth,
} from "@/utils/incentiveCalculator";
import { buildPerformanceHistory } from "@/utils/performanceHistory";
import { supabase } from "@/utils/supabase";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface UserProfile {
    id: number;
    auth_user_id: string;
    nik: string | null;
    full_name: string | null;
    role: string | null;
    avatar_url: string | null;
}

interface PpdRow {
    id: number;
    nik: string;
    tgl_ppd: string;
    mcy: number;
    car: number;
    updated_at: string | null;
}

interface PpdRank {
    rank_mcy: number;
    rank_car: number;
    total_mcy: number;
    total_car: number;
}

function getYearMonthParts(tglPpd: string) {
    const match = /^(\d{4})-(\d{2})/.exec(tglPpd);
    if (match) {
        return { year: Number(match[1]), month: Number(match[2]) };
    }
    const d = new Date(tglPpd);
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

function getSixMonthsAgoDateStr(refDate: Date = new Date()): string {
    const totalMonthsIndex = refDate.getFullYear() * 12 + refDate.getMonth() - 5;
    const y = Math.floor(totalMonthsIndex / 12);
    const m = (totalMonthsIndex % 12) + 1;
    return `${y}-${String(m).padStart(2, "0")}-01`;
}

export default function Home() {
    const { showPopup } = usePopup();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [ppdList, setPpdList] = useState<PpdRow[]>([]);
    const [rank, setRank] = useState<PpdRank | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const hasLoadedOnce = useRef(false);
    const isFetchingRef = useRef(false);
    const lastFetchAtRef = useRef(0);

    const fetchHomeData = useCallback(
        async (isRefresh = false, force = false) => {
            if (isFetchingRef.current) return;

            const nowMs = Date.now();
            if (!isRefresh && !force && hasLoadedOnce.current && nowMs - lastFetchAtRef.current < 30000) {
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
                    .single();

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

                if (profileData?.nik) {
                    const now = new Date();
                    const sixMonthsAgoStr = getSixMonthsAgoDateStr(now);

                    const [ppdRes, rankRes] = await Promise.all([
                        supabase
                            .from("result_ppd")
                            .select("id, nik, tgl_ppd, mcy, car, updated_at")
                            .eq("nik", profileData.nik)
                            .gte("tgl_ppd", sixMonthsAgoStr)
                            .order("tgl_ppd", { ascending: false }),
                        supabase
                            .rpc("get_user_ppd_rank", {
                                p_nik: profileData.nik,
                                p_year: now.getFullYear(),
                                p_month: now.getMonth() + 1,
                            })
                            .single(),
                    ]);

                    if (ppdRes.error) {
                        console.error("Gagal memuat result_ppd:", ppdRes.error.message);
                        setPpdList([]);
                    } else {
                        setPpdList(ppdRes.data ?? []);
                    }

                    if (rankRes.error) {
                        console.error("Gagal memuat rank:", rankRes.error.message);
                        setRank(null);
                    } else {
                        setRank((rankRes.data as PpdRank | null) ?? null);
                    }
                } else {
                    setPpdList([]);
                    setRank(null);
                }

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
            fetchHomeData(false, false);
        }, [fetchHomeData])
    );

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const { year: prevYear, month: prevMonth } = getPreviousYearMonth(currentYear, currentMonth);

    const currentMonthRows = ppdList.filter((row) => {
        const { year, month } = getYearMonthParts(row.tgl_ppd);
        return year === currentYear && month === currentMonth;
    });

    const prevMonthRows = ppdList.filter((row) => {
        const { year, month } = getYearMonthParts(row.tgl_ppd);
        return year === prevYear && month === prevMonth;
    });

    const monthlyMcy = currentMonthRows.reduce((sum, r) => sum + (r.mcy ?? 0), 0);
    const monthlyCar = currentMonthRows.reduce((sum, r) => sum + (r.car ?? 0), 0);

    const prevMonthlyMcy = prevMonthRows.reduce((sum, r) => sum + (r.mcy ?? 0), 0);
    const prevMonthlyCar = prevMonthRows.reduce((sum, r) => sum + (r.car ?? 0), 0);

    const comparison = calculateMonthlyIncentiveComparison(
        monthlyMcy,
        monthlyCar,
        prevMonthlyMcy,
        prevMonthlyCar
    );

    const formattedIncentive = loading
        ? "Memuat..."
        : formatRupiah(comparison.currentIncentive.totalIncentive);

    const mcyArrow: "up" | "down" = monthlyMcy > prevMonthlyMcy ? "up" : "down";
    const carArrow: "up" | "down" = monthlyCar > prevMonthlyCar ? "up" : "down";

    const latestDay = ppdList[0];
    const lastUpdate = latestDay?.tgl_ppd ?? "-";
    const performanceHistory = buildPerformanceHistory(ppdList, now, 5);

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchHomeData(true, true)}
                    />
                }
            >
                <CardProfile
                    name={loading ? "Memuat..." : profile?.full_name ?? "-"}
                    update={lastUpdate}
                    rankMcy={rank?.rank_mcy ?? 0}
                    rankCar={rank?.rank_car ?? 0}
                    avatar={profile?.avatar_url ? { uri: profile.avatar_url } : undefined}
                />

                <View style={styles.container}>
                    <ValueBox
                        title="Estimasi Insentif"
                        amount={formattedIncentive}
                        percentage={loading ? "..." : comparison.percentageText}
                        symbolPercentage={comparison.symbolPercentage}
                    />

                    <View style={styles.CartPPD}>
                        <Text style={styles.textPPD}>PPD achievements this month</Text>
                        <View style={styles.wrapCard}>
                            <CardAchievement ppd={monthlyMcy} type="motorcycle" arrow={mcyArrow} />
                            <CardAchievement ppd={monthlyCar} type="car" arrow={carArrow} />
                        </View>
                    </View>

                    <Chart data={performanceHistory} />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    container: {
        paddingHorizontal: 26,
        marginBottom: 120,
    },
    CartPPD: {
        backgroundColor: Colors.surface.background,
        borderRadius: 16,
        paddingVertical: 16,
        paddingHorizontal: 16,
        marginTop: 16,
    },
    wrapCard: {
        flexDirection: "row",
        gap: 16,
    },
    textPPD: {
        marginBottom: 16,
        fontSize: 15,
        fontFamily: Fonts.bold,
        color: Colors.text.primary
    },
});