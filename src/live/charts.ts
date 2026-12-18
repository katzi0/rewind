import { AgCartesianChartOptions } from 'ag-charts-community';
import { chartTheme } from '../core/theme';

export const TONIGHT_CHART: AgCartesianChartOptions = {
  theme: chartTheme,
  title: { text: 'Rentals tonight, by hour' },
  height: 300,
  series: [{ type: 'bar', xKey: 'hour', yKey: 'rentals', yName: 'Rentals', cornerRadius: 4 }],
  legend: { enabled: false },
};

export const TOP_SELLERS_CHART: AgCartesianChartOptions = {
  theme: chartTheme,
  title: { text: 'Top selling records this month' },
  height: 300,
  series: [{ type: 'bar', direction: 'horizontal', xKey: 'album', yKey: 'sold', yName: 'Copies sold', cornerRadius: 4 }],
  legend: { enabled: false },
};
