export interface MonthlyPerformanceItem {
    year: number;
    month: number;       // 1 - 12
    yearMonth: string;   // contoh: "2026-12"
    label: string;       // contoh: "Des"
    mcy: number;
    car: number;
}

interface RawPpdItem {
    tgl_ppd: string;
    mcy?: number | null;
    car?: number | null;
}

const MONTH_SHORT_NAMES = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
];

function parseYearMonth(tglPpd: string): { year: number; month: number } {
    const match = /^(\d{4})-(\d{2})/.exec(tglPpd);
    if (match) {
        return { year: Number(match[1]), month: Number(match[2]) };
    }
    const d = new Date(tglPpd);
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

/**
 * Menghasilkan daftar periode dari (bulan ini - 5 bulan) s/d bulan ini,
 * lalu merekap total MCY & CAR per bulan.
 * Hanya mengembalikan bulan yang sudah memiliki data pada periode tersebut.
 */
export function buildPerformanceHistory(
    ppdList: RawPpdItem[],
    referenceDate: Date = new Date(),
    monthsBack = 5
): MonthlyPerformanceItem[] {
    const baseYear = referenceDate.getFullYear();
    const baseMonth = referenceDate.getMonth() + 1; // 1..12

    // Susun rentang bulan dari (base - monthsBack) sampai base (urutan kronologis naik)
    const periods: { year: number; month: number; key: string; label: string }[] = [];

    for (let offset = monthsBack; offset >= 0; offset--) {
        const totalMonthsIndex = baseYear * 12 + (baseMonth - 1) - offset;
        const y = Math.floor(totalMonthsIndex / 12);
        const m = (totalMonthsIndex % 12) + 1;
        const mm = String(m).padStart(2, "0");

        periods.push({
            year: y,
            month: m,
            key: `${y}-${mm}`,
            label: MONTH_SHORT_NAMES[m - 1] ?? mm,
        });
    }

    // Siapkan penampung rekap per bulan
    const recapMap = new Map<string, { mcy: number; car: number; hasRow: boolean }>();
    for (const p of periods) {
        recapMap.set(p.key, { mcy: 0, car: 0, hasRow: false });
    }

    // Akumulasikan MCY dan CAR ke bulan yang sesuai
    for (const row of ppdList) {
        const { year, month } = parseYearMonth(row.tgl_ppd);
        const mm = String(month).padStart(2, "0");
        const key = `${year}-${mm}`;

        const bucket = recapMap.get(key);
        if (bucket) {
            bucket.mcy += row.mcy ?? 0;
            bucket.car += row.car ?? 0;
            bucket.hasRow = true;
        }
    }

    // Kembalikan hanya bulan yang sudah ada datanya agar bulan kosong belum muncul
    return periods
        .filter((p) => recapMap.get(p.key)?.hasRow)
        .map((p) => {
            const bucket = recapMap.get(p.key)!;
            return {
                year: p.year,
                month: p.month,
                yearMonth: p.key,
                label: p.label,
                mcy: bucket.mcy,
                car: bucket.car,
            };
        });
}