export interface LeaderboardEntry {
    id: string;
    nik: string;
    name: string;
    total: number;
    avatar: string | null;
}

export interface RawLeaderboardRow {
    nik: string;
    tgl_ppd: string;
    mcy?: number | null;
    car?: number | null;
    full_name?: string | null;
    avatar_url?: string | null;
}

function parseYearMonth(tglPpd: string): { year: number; month: number } {
    const match = /^(\d{4})-(\d{2})/.exec(tglPpd);
    if (match) {
        return { year: Number(match[1]), month: Number(match[2]) };
    }
    const d = new Date(tglPpd);
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

/**
 * Merekomendasikan ranking MCY atau CAR per user pada tahun & bulan tertentu.
 */
export function buildMonthlyLeaderboard(
    rows: RawLeaderboardRow[],
    category: "mcy" | "car",
    targetYear: number = new Date().getFullYear(),
    targetMonth: number = new Date().getMonth() + 1
): LeaderboardEntry[] {
    const map = new Map<
        string,
        { nik: string; name: string; total: number; avatar: string | null }
    >();

    for (const row of rows) {
        const { year, month } = parseYearMonth(row.tgl_ppd);
        if (year !== targetYear || month !== targetMonth) {
            continue;
        }

        const unitValue = category === "mcy" ? Number(row.mcy ?? 0) : Number(row.car ?? 0);
        const existing = map.get(row.nik);

        if (existing) {
            existing.total += unitValue;
            if (!existing.name && row.full_name) existing.name = row.full_name;
            if (!existing.avatar && row.avatar_url) existing.avatar = row.avatar_url;
        } else {
            map.set(row.nik, {
                nik: row.nik,
                name: row.full_name?.trim() || row.nik,
                total: unitValue,
                avatar: row.avatar_url ?? null,
            });
        }
    }

    return Array.from(map.values())
        .sort((a, b) => b.total - a.total)
        .map((item, idx) => ({
            id: `${category}-${item.nik}-${idx}`,
            nik: item.nik,
            name: item.name,
            total: item.total,
            avatar: item.avatar,
        }));
}