export function getConversionRate(
	visits: number | undefined,
	submissions: number | undefined,
): string {
	if (!visits || visits <= 0) return '—';
	if (!submissions || submissions <= 0) return '0%';

	const rawPct = (submissions / visits) * 100;
	const clamped = Math.min(100, rawPct);
	const decimals = clamped < 10 ? 1 : 0;

	return `${clamped.toFixed(decimals)}%`;
}
