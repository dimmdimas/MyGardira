import { Button, Gap } from "@/component/atoms";
import { Banner, PhotoProfile, SummaryProfile } from "@/component/molecules";
import { usePopup } from "@/component/molecules/AppPopup/AppPopup";
import {
    calculateMonthlyIncentiveComparison,
    formatRupiah,
    getPreviousYearMonth,
} from "@/utils/incentiveCalculator";
import { isPrivilegedRole } from "@/utils/role";
import { supabase } from "@/utils/supabase";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ProfileProps {
  showSummary?: boolean;
}

interface ProfileRecord {
  id: number;
  auth_user_id: string;
  nik: string | null;
  full_name: string | null;
  role: string | null;
  avatar_url: string | null;
}

interface PpdItem {
  tgl_ppd: string;
  mcy: number | null;
  car: number | null;
}

interface RankSummary {
  rank_mcy: number;
  rank_car: number;
}

interface UserPpdRankRpcRow {
  rank_mcy: number | string | null;
  rank_car: number | string | null;
}

function getYearMonth(tglPpd: string) {
  const match = /^(\d{4})-(\d{2})/.exec(tglPpd);
  if (match) {
    return { year: Number(match[1]), month: Number(match[2]) };
  }
  const d = new Date(tglPpd);
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

function getTwoMonthsAgoStartStr(refDate: Date = new Date()): string {
  const totalMonthsIndex = refDate.getFullYear() * 12 + refDate.getMonth() - 1;
  const y = Math.floor(totalMonthsIndex / 12);
  const m = (totalMonthsIndex % 12) + 1;
  return `${y}-${String(m).padStart(2, "0")}-01`;
}

export default function Profile({ showSummary = true }: ProfileProps) {
  const { showPopup } = usePopup();

  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [ppdItems, setPpdItems] = useState<PpdItem[]>([]);
  const [rank, setRank] = useState<RankSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const hasLoadedOnce = useRef(false);
  const isFetchingRef = useRef(false);
  const lastFetchAtRef = useRef(0);

  const fetchProfileData = useCallback(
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

        const isPrivileged = isPrivilegedRole(profileData?.role);
        const shouldLoadSummary = showSummary && !isPrivileged;
        const cleanNik = profileData?.nik ? String(profileData.nik).trim() : "";

        if (shouldLoadSummary && cleanNik) {
          const now = new Date();
          const currentYear = now.getFullYear();
          const currentMonth = now.getMonth() + 1;
          const startStr = getTwoMonthsAgoStartStr(now);

          const [{ data: ppdData }, { data: rankData }] = await Promise.all([
            supabase
              .from("result_ppd")
              .select("tgl_ppd, mcy, car")
              .eq("nik", cleanNik)
              .gte("tgl_ppd", startStr),
            supabase
              .rpc("get_user_ppd_rank", {
                p_nik: cleanNik,
                p_year: currentYear,
                p_month: currentMonth,
              })
              .maybeSingle(),
          ]);

          setPpdItems(ppdData ?? []);
          if (rankData) {
            const row = rankData as UserPpdRankRpcRow;
            setRank({
              rank_mcy: Number(row.rank_mcy ?? 0),
              rank_car: Number(row.rank_car ?? 0),
            });
          } else {
            setRank(null);
          }
        } else {
          setPpdItems([]);
          setRank(null);
        }

        hasLoadedOnce.current = true;
        lastFetchAtRef.current = Date.now();
      } catch {
        showPopup({
          variant: "error",
          title: "Koneksi Bermasalah",
          message: "Tidak dapat terhubung ke server.",
          primaryText: "Coba Lagi",
        });
      } finally {
        isFetchingRef.current = false;
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showPopup, showSummary]
  );

  useFocusEffect(
    useCallback(() => {
      fetchProfileData(false, false);
    }, [fetchProfileData])
  );

  const isPrivileged = isPrivilegedRole(profile?.role);
  const shouldShowSummary = showSummary && !isPrivileged;

  const comparison = useMemo(() => {
    if (!shouldShowSummary) {
      return null;
    }

    const now = new Date();
    const currYear = now.getFullYear();
    const currMonth = now.getMonth() + 1;
    const { year: prevYear, month: prevMonth } = getPreviousYearMonth(currYear, currMonth);

    let currMcy = 0;
    let currCar = 0;
    let prevMcy = 0;
    let prevCar = 0;

    for (const row of ppdItems) {
      const { year, month } = getYearMonth(row.tgl_ppd);
      if (year === currYear && month === currMonth) {
        currMcy += Number(row.mcy ?? 0);
        currCar += Number(row.car ?? 0);
      } else if (year === prevYear && month === prevMonth) {
        prevMcy += Number(row.mcy ?? 0);
        prevCar += Number(row.car ?? 0);
      }
    }

    return calculateMonthlyIncentiveComparison(currMcy, currCar, prevMcy, prevCar);
  }, [ppdItems, shouldShowSummary]);

  const executeSignOut = async () => {
    try {
      setIsSigningOut(true);
      const { error } = await supabase.auth.signOut();
      if (error) {
        showPopup({
          variant: "error",
          title: "Gagal Keluar",
          message: error.message || "Terjadi kendala saat keluar. Silakan coba lagi.",
          primaryText: "Coba Lagi",
        });
      } else {
        router.replace("/login");
      }
    } catch {
      showPopup({
        variant: "error",
        title: "Terjadi Kesalahan",
        message: "Tidak dapat memproses permintaan keluar saat ini.",
        primaryText: "Coba Lagi",
      });
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleSignOutPress = () => {
    if (isSigningOut) return;

    showPopup({
      variant: "warning",
      title: "Keluar dari Akun",
      message: "Sesi login Anda akan diakhiri di perangkat ini. Lanjutkan?",
      primaryText: "Ya, Keluar",
      primaryColor: "#C42847",
      onPrimaryPress: executeSignOut,
      secondaryText: "Batal",
    });
  };

  const displayName = loading ? "Memuat..." : profile?.full_name || "-";
  const initialAvatar = profile?.avatar_url?.trim()
    ? { uri: profile.avatar_url.trim() }
    : undefined;

  const normalizedRole = profile?.role?.trim().toLowerCase();
  const unitLabel =
    normalizedRole === "user"
      ? "PPS Jateng"
      : normalizedRole === "admin"
        ? "OSH-Jtg · Admin"
        : normalizedRole === "developer"
          ? "[DEV]"
          : profile?.role?.trim() || "";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchProfileData(true, true)}
          />
        }
      >
        <Banner title="Profile" />
        <View style={styles.wrap}>
          <PhotoProfile
            type="view"
            name={displayName}
            unit={unitLabel}
            initialImage={initialAvatar}
          />

          {shouldShowSummary && comparison && (
            <SummaryProfile
              rankMcy={rank?.rank_mcy ?? 0}
              rankCar={rank?.rank_car ?? 0}
              amount={loading ? "Memuat..." : formatRupiah(comparison.currentIncentive.totalIncentive)}
              percentage={loading ? "..." : comparison.percentageText}
              symbolPercentage={comparison.symbolPercentage}
            />
          )}

          <Gap height={20} />

          <Button
            title="Edit Profile"
            onPress={() => router.push("/editProfile")}
            color="#F9F9F9"
          />
          <Gap height={10} />
          <Button
            title={isSigningOut ? "Signing Out..." : "Sign Out"}
            onPress={handleSignOutPress}
            color="#C42847"
          />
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
  wrap: {
    paddingHorizontal: 26,
    marginTop: 32,
    paddingBottom: 24,
  },
});