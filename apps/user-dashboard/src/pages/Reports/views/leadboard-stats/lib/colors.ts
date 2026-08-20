export const CHART_COLORS = [
	'#0088FE',
	'#00C49F',
	'#FFBB28',
	'#FF8042',
	'#8884D8',
	'#82CA9D',
	'#FF6B6B',
	'#48DBFB',
	'#F368E0',
	'#1DD1A1',
	'#FF9F43',
	'#54A0FF',
	'#FF9FF3',
	'#FECA57',
	'#00D2D3',
	'#5F27CD',
	'#C8D6E5',
] as const;

export function pickChartColor(index: number) {
	return CHART_COLORS[index % CHART_COLORS.length];
}
