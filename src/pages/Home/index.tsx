import { Button } from "@/component/atoms";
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
import { useCallback, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AdminDashboardPage } from "../AdminDashboardPage";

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

const HISTORY_MONTHS = 6;
const CACHE_TTL_MS = 30_000;

function getYearMonthParts(tglPpd: string) {
    const match = /^(\d{4})-(\d{2})/.exec(tglPpd);
    if (match) {
        return { year: Number(match[1]), month: Number(match[2]) };
    }
    const d = new Date(tglPpd);
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

function getMonthsAgoDateStr(refDate: Date = new Date(), monthsBack: number = HISTORY_MONTHS): string {
    const totalMonthsIndex = refDate.getFullYear() * 12 + refDate.getMonth() - (monthsBack - 1);
    const y = Math.floor(totalMonthsIndex / 12);
    const m = (totalMonthsIndex % 12) + 1;
    return `${y}-${String(m).padStart(2, "0")}-01`;
}

export function isStaffPrivilegedRole(role?: string | null): boolean {
    const normalized = (role ?? "").trim().toLowerCase();
    return normalized === "admin" || normalized === "developer";
}

export default function Home() {
    const { showPopup } = usePopup();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [ppdList, setPpdList] = useState<PpdRow[]>([]);
    const [rank, setRank] = useState<PpdRank | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [refreshTick, setRefreshTick] = useState(0);

    const hasLoadedOnce = useRef(false);
    const isFetchingRef = useRef(false);
    const lastFetchAtRef = useRef(0);

    const fetchHomeData = useCallback(
        async (isRefresh = false, force = false) => {
            if (isFetchingRef.current && !force) return;

            const nowMs = Date.now();
            if (!isRefresh && !force && hasLoadedOnce.current && nowMs - lastFetchAtRef.current < CACHE_TTL_MS) {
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

                if (isStaffPrivilegedRole(profileData?.role)) {
                    setPpdList([]);
                    setRank(null);
                    setRefreshTick((t) => t + 1);
                    hasLoadedOnce.current = true;
                    lastFetchAtRef.current = Date.now();
                    return;
                }

                if (profileData?.nik) {
                    const cleanNik = profileData.nik.trim();
                    const now = new Date();
                    const startDateStr = getMonthsAgoDateStr(now, HISTORY_MONTHS);

                    const [ppdRes, rankRes] = await Promise.all([
                        supabase
                            .from("result_ppd")
                            .select("id, nik, tgl_ppd, mcy, car, updated_at")
                            .eq("nik", cleanNik)
                            .gte("tgl_ppd", startDateStr)
                            .order("tgl_ppd", { ascending: false }),
                        supabase
                            .rpc("get_user_ppd_rank", {
                                p_nik: cleanNik,
                                p_year: now.getFullYear(),
                                p_month: now.getMonth() + 1,
                            })
                            .maybeSingle(),
                    ]);

                    if (ppdRes.error) {
                        console.error("Gagal memuat result_ppd:", ppdRes.error.message);
                        setPpdList([]);
                    } else {
                        setPpdList([...(ppdRes.data ?? [])]);
                    }

                    if (rankRes.error) {
                        console.error("Gagal memuat rank:", rankRes.error.message);
                        setRank(null);
                    } else {
                        setRank(rankRes.data ? { ...(rankRes.data as PpdRank) } : null);
                    }
                } else {
                    setPpdList([]);
                    setRank(null);
                }

                setRefreshTick((t) => t + 1);
                hasLoadedOnce.current = true;
                lastFetchAtRef.current = Date.now();
            } catch (err) {
                console.error("HOME_FETCH_ERROR:", err);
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

    const summary = useMemo(() => {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        const { year: prevYear, month: prevMonth } = getPreviousYearMonth(currentYear, currentMonth);

        let monthlyMcy = 0;
        let monthlyCar = 0;
        let prevMonthlyMcy = 0;
        let prevMonthlyCar = 0;
        let latestDate = "-";

        for (const row of ppdList) {
            if (row.tgl_ppd && (latestDate === "-" || row.tgl_ppd > latestDate)) {
                latestDate = row.tgl_ppd;
            }
            const { year, month } = getYearMonthParts(row.tgl_ppd);
            if (year === currentYear && month === currentMonth) {
                monthlyMcy += row.mcy ?? 0;
                monthlyCar += row.car ?? 0;
            } else if (year === prevYear && month === prevMonth) {
                prevMonthlyMcy += row.mcy ?? 0;
                prevMonthlyCar += row.car ?? 0;
            }
        }

        const comparison = calculateMonthlyIncentiveComparison(
            monthlyMcy,
            monthlyCar,
            prevMonthlyMcy,
            prevMonthlyCar
        );

        const mcyArrow: "up" | "down" = monthlyMcy > prevMonthlyMcy ? "up" : "down";
        const carArrow: "up" | "down" = monthlyCar > prevMonthlyCar ? "up" : "down";
        const performanceHistory = buildPerformanceHistory(ppdList, now, HISTORY_MONTHS);

        return {
            monthlyMcy,
            monthlyCar,
            comparison,
            mcyArrow,
            carArrow,
            lastUpdate: latestDate,
            performanceHistory,
        };
    }, [ppdList]);

    if (loading && !hasLoadedOnce.current) {
        return (
            <SafeAreaView style={styles.loadingWrap}>
                <ActivityIndicator size="large" color="#1B998B" />
            </SafeAreaView>
        );
    }

    if (isStaffPrivilegedRole(profile?.role)) {
        return <AdminDashboardPage />;
    }

    const formattedIncentive = formatRupiah(summary.comparison.currentIncentive.totalIncentive);

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchHomeData(true, true)}
                    />
                }
            >
                <CardProfile
                    name={profile?.full_name ?? "-"}
                    update={summary.lastUpdate}
                    rankMcy={rank?.rank_mcy ?? 0}
                    rankCar={rank?.rank_car ?? 0}
                    avatar={profile?.avatar_url ? { uri: profile.avatar_url } : undefined}
                />

                <View style={styles.container}>
                    {Platform.OS === "web" && (
                        <View style={styles.webRefreshWrap}>
                            <Button
                                title={refreshing ? "Memuat ulang..." : "Refresh Data"}
                                onPress={() => fetchHomeData(true, true)}
                            />
                        </View>
                    )}

                    <ValueBox
                        key={`val-${refreshTick}`}
                        title="Estimasi Insentif"
                        amount={formattedIncentive}
                        percentage={summary.comparison.percentageText}
                        symbolPercentage={summary.comparison.symbolPercentage}
                    />

                    <View style={styles.CartPPD}>
                        <Text style={styles.textPPD}>PPD achievements this month</Text>
                        <View style={styles.wrapCard}>
                            <CardAchievement
                                key={`mcy-${refreshTick}`}
                                ppd={summary.monthlyMcy}
                                type="motorcycle"
                                arrow={summary.mcyArrow}
                            />
                            <CardAchievement
                                key={`car-${refreshTick}`}
                                ppd={summary.monthlyCar}
                                type="car"
                                arrow={summary.carArrow}
                            />
                        </View>
                    </View>

                    <Chart key={`chart-${refreshTick}`} data={summary.performanceHistory} />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    loadingWrap: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    scrollContent: {
        paddingBottom: 120,
    },
    container: {
        paddingHorizontal: 26,
    },
    webRefreshWrap: {
        marginTop: 12,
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
        color: Colors.text.primary,
    },
});