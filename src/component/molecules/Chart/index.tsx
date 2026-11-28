import { useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { BarChart } from 'react-native-chart-kit/v2';

type PerformanceItem = {
  month: string;
  mcy: number;
  car: number;
};

const data: PerformanceItem[] = [
  { month: 'Jan', mcy: 528, car: 62 },
  { month: 'Feb', mcy: 774, car: 34 },
  { month: 'Mar', mcy: 800, car: 88 },
  { month: 'Apr', mcy: 696, car: 41 },
  { month: 'May', mcy: 754, car: 20 },
  { month: 'Juni', mcy: 906, car: 40 },
];

export function Chart() {
  const { width } = useWindowDimensions();
  const chartWidth = Math.max(width - 70, 240);

  const yMax = useMemo(() => {
    const highest = Math.max(0, ...data.flatMap((d) => [d.mcy, d.car]));
    const step = highest >= 500 ? 200 : 50;
    return Math.ceil((highest * 1.25) / step) * step;
  }, []);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Performance History</Text>

      <View style={styles.chartWrapper}>
        <BarChart
          data={data}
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
    marginTop: 16
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  chartWrapper: {
    paddingTop: 16,
    overflow: 'visible',
  },
});