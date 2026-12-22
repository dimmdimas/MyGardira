import { Banner } from "@/component/molecules";
import { CategoryTabs, Label } from "@/component/molecules/CategoryTabs";
import { CarRankView, McyRankView } from "@/component/molecules/Leaderboard";
import { buildAvatarSource, SingleImageSource } from "@/utils/imageSource";
import type { LeaderboardEntry } from "@/utils/leaderboard";
import { supabase } from "@/utils/supabase";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface MonthlyLeaderboardRpcRow {
  nik: string;
  full_name: string | null;
  avatar_url: string | null;
  total_mcy: number | string;
  total_car: number | string;
  rank_mcy: number | string;
  rank_car: number | string;
}

export interface OptimizedLeaderboardEntry extends LeaderboardEntry {
  avatarSource: SingleImageSource;
}

function mapRankedEntries(
  baseItems: {
    nik: string;
    name: string;
    avatar: string | null;
    avatarSource: SingleImageSource;
    total: number;
    rank: number;
  }[],
  prefix: "mcy" | "car"
): OptimizedLeaderboardEntry[] {
  return [...baseItems]
    .sort((a, b) => a.rank - b.rank)
    .map((item, idx) => ({
      id: `${prefix}-${item.nik}-${idx}`,
      nik: item.nik,
      name: item.name,
      total: item.total,
      avatar: item.avatar,
      avatarSource: item.avatarSource,
    }));
}

export default function Leaderboard() {
  const [tab, setTab] = useState<Label>("mcy");
  const [hasOpenedCar, setHasOpenedCar] = useState(false);
  const [mcyRank, setMcyRank] = useState<OptimizedLeaderboardEntry[]>([]);
  const [carRank, setCarRank] = useState<OptimizedLeaderboardEntry[]>([]);
  const [lastUpdate, setLastUpdate] = useState<string>("-");
  const [refreshing, setRefreshing] = useState(false);

  const hasLoadedOnce = useRef(false);
  const isFetchingRef = useRef(false);
  const lastFetchAtRef = useRef(0);

  const handleTabChange = useCallback((nextTab: Label) => {
    setTab(nextTab);
    if (nextTab === "car") {
      setHasOpenedCar(true);
    }
  }, []);

  const fetchLeaderboard = useCallback(async (isRefresh = false, force = false) => {
    if (isFetchingRef.current) return;

    const nowMs = Date.now();
    if (!isRefresh && !force && hasLoadedOnce.current && nowMs - lastFetchAtRef.current < 30000) {
      return;
    }

    isFetchingRef.current = true;
    try {
      if (isRefresh) setRefreshing(true);

      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;

      const [{ data: latestPpd, error: latestError }, { data: rpcData, error: rpcError }] =
        await Promise.all([
          supabase
            .from("result_ppd")
            .select("tgl_ppd")
            .order("tgl_ppd", { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase.rpc("get_monthly_leaderboard", {
            p_year: currentYear,
            p_month: currentMonth,
          }),
        ]);

      if (!latestError && latestPpd?.tgl_ppd) {
        setLastUpdate(latestPpd.tgl_ppd);
      }

      if (rpcError) {
        console.error("Gagal memuat leaderboard RPC:", rpcError.message);
        return;
      }

      const rows = (rpcData as MonthlyLeaderboardRpcRow[] | null) ?? [];

      const baseItems = rows.map((item) => {
        const cleanNik = String(item.nik ?? "").trim();
        const cleanAvatar = item.avatar_url?.trim() || null;
        return {
          nik: cleanNik,
          name: item.full_name?.trim() || cleanNik,
          avatar: cleanAvatar,
          avatarSource: buildAvatarSource(cleanAvatar),
          totalMcy: Number(item.total_mcy ?? 0),
          totalCar: Number(item.total_car ?? 0),
          rankMcy: Number(item.rank_mcy ?? 0),
          rankCar: Number(item.rank_car ?? 0),
        };
      });

      setMcyRank(
        mapRankedEntries(
          baseItems.map(({ totalMcy, rankMcy, totalCar: _car, rankCar: _rCar, ...rest }) => ({
            ...rest,
            total: totalMcy,
            rank: rankMcy,
          })),
          "mcy"
        )
      );

      setCarRank(
        mapRankedEntries(
          baseItems.map(({ totalCar, rankCar, totalMcy: _mcy, rankMcy: _rMcy, ...rest }) => ({
            ...rest,
            total: totalCar,
            rank: rankCar,
          })),
          "car"
        )
      );

      hasLoadedOnce.current = true;
      lastFetchAtRef.current = Date.now();
    } finally {
      isFetchingRef.current = false;
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchLeaderboard(false, false);
    }, [fetchLeaderboard])
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchLeaderboard(true, true)}
          />
        }
      >
        <Banner title="Leaderboard" update={lastUpdate} />
        <View style={styles.containerRank}>
          <CategoryTabs value={tab} onChange={handleTabChange} />

          <View style={tab === "mcy" ? styles.visibleTab : styles.hiddenTab}>
            <McyRankView data={mcyRank} />
          </View>

          {hasOpenedCar && (
            <View style={tab === "car" ? styles.visibleTab : styles.hiddenTab}>
              <CarRankView data={carRank} />
            </View>
          )}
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
  containerRank: {
    padding: 26,
    flex: 1,
  },
  visibleTab: {
    display: "flex",
  },
  hiddenTab: {
    display: "none",
  },
});