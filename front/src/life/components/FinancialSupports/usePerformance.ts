import { useMemo } from "react";

export type ChartPoint = {
  time: string;
  close: number;
};

export const usePerformance = (data: ChartPoint[]) => {
  return useMemo(() => {
    if (!data || data.length < 2) {
      return {
        performance: null,
        startDate: null,
        maxPerf: null,
        minPerf: null,
      };
    }

    const sorted = [...data].sort(
      (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime(),
    );

    const first = sorted[0];
    const last = sorted[sorted.length - 1];

    if (!first?.close || !last?.close) {
      return {
        performance: null,
        startDate: null,
        maxPerf: null,
        minPerf: null,
      };
    }

    const performance = ((last.close - first.close) / first.close) * 100;

    const maxValue = Math.max(...sorted.map((d) => d.close));
    const minValue = Math.min(...sorted.map((d) => d.close));

    const maxPerf = ((maxValue - first.close) / first.close) * 100;

    const minPerf = ((minValue - first.close) / first.close) * 100;

    return {
      performance,
      startDate: new Date(first.time),
      maxPerf,
      minPerf,
    };
  }, [data]);
};
