export const formatUsd = (n: number | null): string => {
	if (n === null || n === undefined || Number.isNaN(n)) return '—';
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
	}).format(n);
};

/** Threshold (USD) below which a provider's remaining balance is shown as low. */
export const LOW_BALANCE_THRESHOLD = 10;

/** Integer token counts with thousands separators; `—` for null/NaN. */
export const formatTokens = (n: number | null): string => {
	if (n === null || n === undefined || Number.isNaN(n)) return '—';
	return new Intl.NumberFormat('en-US').format(n);
};

/** Default analytics range: 1st of the current month 00:00 → now (ISO strings). */
export const monthToDateRange = (now: Date): { from: string; to: string } => {
	const from = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
	return { from: from.toISOString(), to: now.toISOString() };
};
