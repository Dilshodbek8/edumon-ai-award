import { format, isValid, parseISO } from 'date-fns';
import type { Locale } from 'react-day-picker';

export function formatDateRange(
	start: string | Date | null,
	end: string | Date | null,
	locale: Locale,
) {
	// Parse dates safely
	const startDate = start
		? typeof start === 'string'
			? parseISO(start)
			: new Date(start)
		: null;

	const endDate = end
		? typeof end === 'string'
			? parseISO(end)
			: new Date(end)
		: null;

	// Validate dates
	const isValidStart = startDate && isValid(startDate);
	const isValidEnd = endDate && isValid(endDate);

	// Format or return fallback
	return {
		formattedStart: isValidStart
			? format(startDate, 'MMMM d, yyyy', { locale })
			: null,

		formattedEnd: isValidEnd ? format(endDate, 'MMMM d, yyyy', { locale }) : null,

		isCompleteRange: isValidStart && isValidEnd,
	};
}
