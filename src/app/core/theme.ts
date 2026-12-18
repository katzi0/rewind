import { colorSchemeDark, themeQuartz } from 'ag-grid-community';
import { AgChartThemeOverrides, AgChartTheme } from 'ag-charts-community';

export const gridTheme = themeQuartz.withPart(colorSchemeDark).withParams({
  backgroundColor: '#17122e',
  foregroundColor: '#f3ecff',
  headerBackgroundColor: '#211a40',
  accentColor: '#ff4fb4',
  borderColor: '#3a2f66',
  rowHoverColor: '#2a2150',
  selectedRowBackgroundColor: '#3a1f4f',
  fontFamily: 'Inter, system-ui, sans-serif',
  fontSize: 13,
  headerFontWeight: 700,
  wrapperBorderRadius: 10,
});

const overrides: AgChartThemeOverrides = {
  common: {
    background: { fill: '#17122e' },
    title: { color: '#f3ecff', fontFamily: 'Inter, system-ui, sans-serif', fontSize: 14, fontWeight: 'bold' },
  },
};

export const chartTheme: AgChartTheme = {
  baseTheme: 'ag-default-dark',
  palette: { fills: ['#ff4fb4', '#36e0ff', '#ffd23f'], strokes: ['#ff4fb4', '#36e0ff', '#ffd23f'] },
  overrides,
};
