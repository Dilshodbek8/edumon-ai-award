/**
 * Format SM-2 interval (in days) to a human-readable Uzbek string.
 * Used on Anki-style rating buttons to show next review time.
 *
 * @param days - interval in days (0 means lapse/relearning)
 * @param minutes - optional minutes for AGAIN rating (lapse_steps)
 */
export function formatInterval(days: number, minutes?: number): string {
	if (days === 0) {
		return `${minutes || 10} daq`;
	}
	if (days === 1) return '1 kun';
	if (days < 7) return `${days} kun`;
	if (days < 14) return '1 hafta';
	if (days < 30) {
		const weeks = Math.round(days / 7);
		return `${weeks} hafta`;
	}
	if (days < 60) return '1 oy';
	if (days < 365) {
		const months = Math.round(days / 30);
		return `${months} oy`;
	}
	const years = Math.round(days / 365);
	if (years === 1) return '1 yil';
	return `${years} yil`;
}
