import { Fonts } from '@/utils/fonts';
import { useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { BarChart } from 'react-native-chart-kit/v2';

export type PerformanceItem = {
  month: string;
  mcy: number;
  car: number;
};

export type PerformanceInputItem = {
  label?: string;
  month?: string | number;
  mcy: number;
  car: number;
};

interface ChartProps {
  data?: PerformanceInputItem[];
}

export function Chart({ data }: ChartProps) {
  const { width } = useWindowDimensions();
  const chartWidth = Math.max(width - 70, 240);

  const chartData: PerformanceItem[] = useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }

    return data.map((item) => ({
      month: item.label ?? (item.month !== undefined ? String(item.month) : '-'),
      mcy: Number(item.mcy ?? 0),
      car: Number(item.car ?? 0),
    }));
  }, [data]);

  const yMax = useMemo(() => {
    const highest = Math.max(0, ...chartData.flatMap((d) => [d.mcy, d.car]));
    const step = highest >= 500 ? 200 : highest >= 100 ? 50 : 20;
    return Math.max(20, Math.ceil((highest * 1.25) / step) * step);
  }, [chartData]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Performance History</Text>

      <View style={styles.chartWrapper}>
        {chartData.length > 0 ? (
          <BarChart
            data={chartData}
            xKey="month"
            series={[
              { yKey: 'mcy', label: 'MCY', color: '#1E1E1E' },
              { yKey: 'car', label: 'CAR', color: '#E5A900' },
            ]}
            showValuesOnTopOfBars
            width={chartWidth}
            height={290}
            yDomain={[0, yMax]}
          />
        ) : (
          <Text style={styles.emptyText}>Belum ada data performa bulanan.</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    // paddingHorizontal: 26
    marginTop: 16,
  },
  title: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#1C1C1E',
    marginBottom: 12,
  },
  chartWrapper: {
    paddingTop: 16,
    overflow: 'visible',
  },
  emptyText: {
    fontSize: 13,
    color: '#6E6E73',
    textAlign: 'center',
    paddingVertical: 48,
    fontFamily: Fonts.bold
  }
});