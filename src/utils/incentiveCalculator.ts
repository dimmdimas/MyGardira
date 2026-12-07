export interface IncentiveTier {
    min: number;
    max: number; // Infinity untuk >750
    motorRate: number;
    mobilRate: number;
}

export const PPD_TIERS: IncentiveTier[] = [
    { min: 0, max: 350, motorRate: 200, mobilRate: 200 },
    { min: 351, max: 500, motorRate: 400, mobilRate: 400 },
    { min: 501, max: 750, motorRate: 500, mobilRate: 500 },
    { min: 751, max: Infinity, motorRate: 600, mobilRate: 600 },
];

export const DOC_RECEIVE_TIERS: IncentiveTier[] = [
    { min: 0, max: 350, motorRate: 750, mobilRate: 1500 },
    { min: 351, max: 500, motorRate: 1050, mobilRate: 2100 },
    { min: 501, max: 750, motorRate: 1300, mobilRate: 2600 },
    { min: 751, max: Infinity, motorRate: 1650, mobilRate: 3300 },
];

export function findTierRate(count: number, tiers: IncentiveTier[]) {
    const safeCount = Math.max(0, count);
    return (
        tiers.find((t) => safeCount >= t.min && safeCount <= t.max) ?? {
            min: 0,
            max: 350,
            motorRate: 0,
            mobilRate: 0,
        }
    );
}

export interface IncentiveCalculationResult {
    totalMonthlyPpd: number;
    ppdIncentive: number;
    docReceiveIncentive: number;
    totalIncentive: number;
    ppdTier: IncentiveTier;
    docTier: IncentiveTier;
}

export function calculateMonthlyIncentive(
    monthlyMcy: number,
    monthlyCar: number
): IncentiveCalculationResult {
    const mcy = Math.max(0, monthlyMcy ?? 0);
    const car = Math.max(0, monthlyCar ?? 0);
    const totalMonthlyPpd = mcy + car;

    // Claim Dokumen Receive menggunakan jumlah PPD yang sama (totalMonthlyPpd)
    const ppdTier = findTierRate(totalMonthlyPpd, PPD_TIERS);
    const docTier = findTierRate(totalMonthlyPpd, DOC_RECEIVE_TIERS);

    const ppdIncentive = mcy * ppdTier.motorRate + car * ppdTier.mobilRate;
    const docReceiveIncentive = mcy * docTier.motorRate + car * docTier.mobilRate;
    const totalIncentive = ppdIncentive + docReceiveIncentive;

    return {
        totalMonthlyPpd,
        ppdIncentive,
        docReceiveIncentive,
        totalIncentive,
        ppdTier,
        docTier,
    };
}

export function formatRupiah(amount: number): string {
    return `Rp. ${Math.round(amount).toLocaleString("id-ID")}`;
}

export interface IncentiveComparisonResult {
    currentIncentive: IncentiveCalculationResult;
    previousIncentive: IncentiveCalculationResult;
    percentageValue: number; // 0 jika bulan kemarin tidak ada data
    percentageText: string;  // contoh: "0%", "+ 12.4%", "- 8.2%"
    symbolPercentage: "up" | "down";
}

function getPreviousYearMonth(year: number, month: number) {
    if (month === 1) {
        return { year: year - 1, month: 12 };
    }
    return { year, month: month - 1 };
}

export function calculateMonthlyIncentiveComparison(
    currentMcy: number,
    currentCar: number,
    previousMcy: number,
    previousCar: number
): IncentiveComparisonResult {
    const currentIncentive = calculateMonthlyIncentive(currentMcy, currentCar);
    const previousIncentive = calculateMonthlyIncentive(previousMcy, previousCar);

    const prevTotalUnits = Math.max(0, previousMcy ?? 0) + Math.max(0, previousCar ?? 0);

    // Jika bulan kemarin tidak ada PPD (insentif 0)
    if (prevTotalUnits === 0 || previousIncentive.totalIncentive <= 0) {
        if (currentIncentive.totalIncentive > 0) {
            return {
                currentIncentive,
                previousIncentive,
                percentageValue: 100,
                percentageText: "+ 100%",
                symbolPercentage: "up",
            };
        }

        return {
            currentIncentive,
            previousIncentive,
            percentageValue: 0,
            percentageText: "0%",
            symbolPercentage: "up",
        };
    }

    // Jika bulan kemarin ada data, hitung persentase asli (bebas > 100%)
    const diff = currentIncentive.totalIncentive - previousIncentive.totalIncentive;
    const rawPct = (diff / previousIncentive.totalIncentive) * 100;
    const roundedPct = Math.round(rawPct);

    if (roundedPct < 0) {
        return {
            currentIncentive,
            previousIncentive,
            percentageValue: roundedPct,
            percentageText: `- ${Math.abs(roundedPct)}%`,
            symbolPercentage: "down",
        };
    }

    return {
        currentIncentive,
        previousIncentive,
        percentageValue: roundedPct,
        percentageText: `+ ${roundedPct}%`,
        symbolPercentage: "up",
    };
}

export { getPreviousYearMonth };
