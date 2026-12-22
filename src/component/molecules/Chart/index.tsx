import { Fonts } from '@/utils/fonts';
import { useMemo, useState } from 'react';
import {
    LayoutChangeEvent,
    Platform,
    StyleSheet,
    Text,
    View,
} from 'react-native';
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

const SERIES_CONFIG = [
  { yKey: 'mcy', label: 'MCY', color: '#1E1E1E' },
  { yKey: 'car', label: 'CAR', color: '#E5A900' },
] as const;

export function Chart({ data }: ChartProps) {
  const [wrapperWidth, setWrapperWidth] = useState<number | null>(null);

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
    return Math.max(20, Math.ceil((highest * 1.35) / step) * step);
  }, [chartData]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const measured = Math.floor(event.nativeEvent.layout.width);
    if (measured > 0 && measured !== wrapperWidth) {
      setWrapperWidth(measured);
    }
  };

  const chartWidth = Math.max((wrapperWidth ?? 300) - 8, 220);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Performance History</Text>

        <View style={styles.legendRow}>
          {SERIES_CONFIG.map((item) => (
            <View key={item.yKey} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <Text style={styles.legendText}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.chartWrapper} onLayout={handleLayout}>
        {chartData.length > 0 ? (
          <View style={styles.chartClip}>
            <BarChart
              data={chartData}
              xKey="month"
              series={[...SERIES_CONFIG]}
              showValuesOnTopOfBars
              width={chartWidth}
              height={290}
              yDomain={[0, yMax]}
            />
          </View>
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
    marginTop: 16,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  title: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#1C1C1E',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontFamily: Fonts.bold,
    color: '#1C1C1E',
  },
  chartWrapper: {
    width: '100%',
    paddingTop: 12,
  },
  chartClip: {
    width: '100%',
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? ({ maxWidth: '100%' } as object) : null),
  },
  emptyText: {
    fontSize: 13,
    color: '#6E6E73',
    textAlign: 'center',
    paddingVertical: 48,
    fontFamily: Fonts.bold,
  },
});