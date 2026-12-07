import {
    calculateMonthlyIncentiveComparison,
    formatRupiah,
    getPreviousYearMonth,
    IncentiveCalculationResult
} from "@/utils/incentiveCalculator";
import { buildPerformanceHistory, MonthlyPerformanceItem } from "@/utils/performanceHistory";

export interface MonthlyPerformanceSummary extends MonthlyPerformanceItem {
    totalUnits: number;
    incentive: IncentiveCalculationResult;
    incentiveFormatted: string;
    growthText: string;
    growthSymbol: "up" | "down";
}

interface RawPpdRow {
    tgl_ppd: string;
    mcy?: number | null;
    car?: number | null;
}

/**
 * Membangun ringkasan performa per bulan (maksimal 6 bulan terakhir: 5 bulan ke belakang + bulan ini),
 * lengkap dengan total unit, estimasi insentif, dan perbandingan terhadap bulan sebelumnya.
 */
export function buildMonthlyPerformanceSummaries(
    ppdList: RawPpdRow[],
    referenceDate: Date = new Date(),
    monthsBack = 5
): MonthlyPerformanceSummary[] {
    // Ambil 6 bulan terakhir (termasuk bulan sebelum bulan terlama agar bulan terlama bisa dihitung selisihnya jika ada)
    const history = buildPerformanceHistory(ppdList, referenceDate, monthsBack);

    const mapByYearMonth = new Map<string, { mcy: number; car: number }>();
    for (const row of ppdList) {
        const match = /^(\d{4})-(\d{2})/.exec(row.tgl_ppd);
        const y = match
            ? Number(match[1])
            : new Date(row.tgl_ppd).getFullYear();
        const m = match
            ? Number(match[2])
            : new Date(row.tgl_ppd).getMonth() + 1;
        const key = `${y}-${String(m).padStart(2, "0")}`;

        const current = mapByYearMonth.get(key) ?? { mcy: 0, car: 0 };
        current.mcy += Number(row.mcy ?? 0);
        current.car += Number(row.car ?? 0);
        mapByYearMonth.set(key, current);
    }

    return history.map((item) => {
        const { year: prevYear, month: prevMonth } = getPreviousYearMonth(item.year, item.month);
        const prevKey = `${prevYear}-${String(prevMonth).padStart(2, "0")}`;
        const prevData = mapByYearMonth.get(prevKey) ?? { mcy: 0, car: 0 };

        const comparison = calculateMonthlyIncentiveComparison(
            item.mcy,
            item.car,
            prevData.mcy,
            prevData.car
        );

        const totalUnits = item.mcy + item.car;

        return {
            ...item,
            totalUnits,
            incentive: comparison.currentIncentive,
            incentiveFormatted: formatRupiah(comparison.currentIncentive.totalIncentive),
            growthText: comparison.percentageText,
            growthSymbol: comparison.symbolPercentage,
        };
    });
}