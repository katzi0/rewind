import { themeBalham } from 'ag-grid-community';
import { AgChartThemeOverrides, AgChartTheme } from 'ag-charts-community';

const font = 'Verdana, Tahoma, Geneva, sans-serif';

export const gridTheme = themeBalham.withParams({
  fontFamily: font,
  fontSize: 12,
  backgroundColor: '#ffffff',
  foregroundColor: '#222222',
  headerBackgroundColor: '#e8e8e8',
  headerTextColor: '#1f3a6b',
  oddRowBackgroundColor: '#f3f6fb',
  borderColor: '#b5b5b5',
  accentColor: '#316ac5',
  rowHoverColor: '#fff8d6',
  selectedRowBackgroundColor: '#cddcf2',
  wrapperBorderRadius: 0,
});

const overrides: AgChartThemeOverrides = {
  common: {
    background: { fill: '#ffffff' },
    title: { color: '#1f3a6b', fontFamily: font, fontSize: 13, fontWeight: 'bold' },
  },
};

export const chartTheme: AgChartTheme = {
  baseTheme: 'ag-default',
  palette: { fills: ['#3d6db5', '#c35a00', '#5a8a2e'], strokes: ['#2b5390', '#9a4700', '#43691f'] },
  overrides,
};
