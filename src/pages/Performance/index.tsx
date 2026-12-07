import { Banner, CardAchievement, Chart, ValueBox } from "@/component/molecules";
import { usePopup } from "@/component/molecules/AppPopup/AppPopup";
import { Colors } from "@/utils/colors";
import { Fonts } from "@/utils/fonts";
import {
    calculateMonthlyIncentiveComparison,
    formatRupiah,
    getPreviousYearMonth,
} from "@/utils/incentiveCalculator";
import { buildMonthlyPerformanceSummaries } from "@/utils/performanceSummary";
import { supabase } from "@/utils/supabase";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface PpdRow {
    id: number;
    nik: string;
    tgl_ppd: string;
    mcy: number;
    car: number;
    updated_at: string | null;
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

export default function Performance() {
    const { showPopup } = usePopup();

    const [ppdList, setPpdList] = useState<PpdRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const hasLoadedOnce = useRef(false);
    const isFetchingRef = useRef(false);
    const lastFetchAtRef = useRef(0);

    const fetchPerformanceData = useCallback(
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
                    .select("nik")
                    .eq("auth_user_id", user.id)
                    .single();

                if (profileError || !profileData?.nik) {
                    setPpdList([]);
                    return;
                }

                const sixMonthsAgoStr = getSixMonthsAgoDateStr(new Date());
                const { data: ppdRows, error: ppdError } = await supabase
                    .from("result_ppd")
                    .select("id, nik, tgl_ppd, mcy, car, updated_at")
                    .eq("nik", profileData.nik)
                    .gte("tgl_ppd", sixMonthsAgoStr)
                    .order("tgl_ppd", { ascending: false });

                if (ppdError) {
                    console.error("Gagal memuat result_ppd di Performance:", ppdError.message);
                    setPpdList([]);
                } else {
                    setPpdList(ppdRows ?? []);
                }

                hasLoadedOnce.current = true;
                lastFetchAtRef.current = Date.now();
            } catch {
                showPopup({
                    variant: "error",
                    title: "Koneksi Bermasalah",
                    message: "Gagal memuat data performa. Periksa koneksi internet Anda.",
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
            fetchPerformanceData(false, false);
        }, [fetchPerformanceData])
    );

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const { year: prevYear, month: prevMonth } = getPreviousYearMonth(currentYear, currentMonth);

    const { monthlyMcy, monthlyCar, prevMonthlyMcy, prevMonthlyCar } = useMemo(() => {
        let currMcy = 0;
        let currCar = 0;
        let pMcy = 0;
        let pCar = 0;

        for (const row of ppdList) {
            const { year, month } = getYearMonthParts(row.tgl_ppd);
            if (year === currentYear && month === currentMonth) {
                currMcy += Number(row.mcy ?? 0);
                currCar += Number(row.car ?? 0);
            } else if (year === prevYear && month === prevMonth) {
                pMcy += Number(row.mcy ?? 0);
                pCar += Number(row.car ?? 0);
            }
        }

        return {
            monthlyMcy: currMcy,
            monthlyCar: currCar,
            prevMonthlyMcy: pMcy,
            prevMonthlyCar: pCar,
        };
    }, [ppdList, currentYear, currentMonth, prevYear, prevMonth]);

    const comparison = useMemo(
        () =>
            calculateMonthlyIncentiveComparison(
                monthlyMcy,
                monthlyCar,
                prevMonthlyMcy,
                prevMonthlyCar
            ),
        [monthlyMcy, monthlyCar, prevMonthlyMcy, prevMonthlyCar]
    );

    const monthlySummaries = useMemo(
        () => buildMonthlyPerformanceSummaries(ppdList, now, 5),
        [ppdList, now]
    );

    const mcyArrow: "up" | "down" = monthlyMcy > prevMonthlyMcy ? "up" : "down";
    const carArrow: "up" | "down" = monthlyCar > prevMonthlyCar ? "up" : "down";

    const lastUpdate = ppdList[0]?.tgl_ppd ?? "-";
    const formattedIncentive = loading
        ? "Memuat..."
        : formatRupiah(comparison.currentIncentive.totalIncentive);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchPerformanceData(true, true)}
                    />
                }
            >
                <Banner title="Performance" update={lastUpdate} />

                <View style={styles.content}>
                    <ValueBox
                        title="Estimasi Insentif Bulan Ini"
                        amount={formattedIncentive}
                        percentage={loading ? "..." : comparison.percentageText}
                        symbolPercentage={comparison.symbolPercentage}
                    />

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Pencapaian Bulan Ini</Text>
                        <View style={styles.rowCards}>
                            <CardAchievement ppd={monthlyMcy} type="motorcycle" arrow={mcyArrow} />
                            <CardAchievement ppd={monthlyCar} type="car" arrow={carArrow} />
                        </View>
                    </View>

                    <Chart data={monthlySummaries} />

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Rekap Bulanan</Text>
                        {monthlySummaries.length === 0 ? (
                            <Text style={styles.emptyText}>Belum ada rekap performa bulanan.</Text>
                        ) : (
                            [...monthlySummaries].reverse().map((item) => (
                                <View key={item.yearMonth} style={styles.monthCard}>
                                    <View style={styles.monthHeader}>
                                        <Text style={styles.monthLabel}>
                                            {item.label} {item.year}
                                        </Text>
                                        <Text style={styles.monthIncentive}>
                                            {item.incentiveFormatted} ({item.growthText})
                                        </Text>
                                    </View>
                                    <Text style={styles.monthSub}>
                                        MCY: {item.mcy} unit • CAR: {item.car} unit • Total: {item.totalUnits} unit
                                    </Text>
                                </View>
                            ))
                        )}
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginBottom: 80,
    },
    content: {
        paddingHorizontal: 20,
        paddingBottom: 24,
    },
    section: {
        marginTop: 20,
    },
    sectionTitle: {
        fontSize: 15,
        fontFamily: Fonts.bold,
        color: Colors.text.primary,
        marginBottom: 10,
    },
    rowCards: {
        flexDirection: "row",
        gap: 12,
    },
    monthCard: {
        backgroundColor: Colors.surface.background,
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
    },
    monthHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 4,
    },
    monthLabel: {
        fontSize: 15,
        fontFamily: Fonts.bold,
        color: Colors.text.primary
    },
    monthIncentive: {
        fontSize: 14,
        fontFamily: Fonts.bold,
        color: Colors.text.primary
    },
    monthSub: {
        fontSize: 13,
        color: Colors.text.secondary,
        fontFamily: Fonts.regular
    },
    emptyText: {
        fontSize: 13,
        color: Colors.text.secondary,
        textAlign: "center",
        paddingVertical: 20,
    },
});