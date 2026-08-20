import { isValid, parse } from 'date-fns';
import type { Matcher } from 'react-day-picker';

export const INPUT_FORMAT = 'dd.MM.yyyy';
export const INPUT_REGEX = /^\d{2}\.\d{2}\.\d{4}$/;

/**
 * Parse a user-typed DD.MM.YYYY string into a Date.
 *
 * Returns null if:
 *   - the string does not match the strict DD.MM.YYYY format, OR
 *   - the parsed date is not a real date (e.g., 32.01.2020, 29.02.2021), OR
 *   - the parsed date is rejected by the provided calendarDisabled matcher.
 */
export function tryParseInput(
	value: string,
	calendarDisabled?: Matcher | Matcher[],
): Date | null {
	if (!INPUT_REGEX.test(value)) return null;

	const parsed = parse(value, INPUT_FORMAT, new Date());
	if (!isValid(parsed)) return null;

	// Reject strings like "29.02.2021" where parse() silently rolls over.
	// date-fns v3 returns a valid Date for rollover inputs, so we verify the
	// round-trip of day/month/year matches what the user typed.
	const [dd, mm, yyyy] = value.split('.').map(Number);
	if (
		parsed.getDate() !== dd ||
		parsed.getMonth() !== mm - 1 ||
		parsed.getFullYear() !== yyyy
	) {
		return null;
	}

	// Normalize to midnight-local so typed-input output matches the
	// react-day-picker calendar-pick convention (both emit clean
	// midnight-local Dates). Without this, the returned Date's time-of-day
	// depends on when parse() ran.
	const normalized = new Date(yyyy, mm - 1, dd);

	if (calendarDisabled && isDateDisabled(normalized, calendarDisabled))
		return null;

	return normalized;
}

/**
 * Evaluate whether a given date is disabled by a react-day-picker matcher.
 *
 * Supports the matcher shapes actually used in this codebase and its stories:
 *   - function `(date: Date) => boolean`
 *   - exact `Date`
 *   - `{ before: Date }`   (strictly before)
 *   - `{ after: Date }`    (strictly after)
 *   - `{ from: Date; to: Date }` (inclusive range)
 *   - array of any of the above (any-match)
 */
export function isDateDisabled(
	date: Date,
	matcher: Matcher | Matcher[] | undefined,
): boolean {
	if (!matcher) return false;

	if (Array.isArray(matcher)) {
		return matcher.some((m) => isDateDisabled(date, m));
	}

	if (typeof matcher === 'function') {
		return (matcher as (d: Date) => boolean)(date);
	}

	if (matcher instanceof Date) {
		return sameDay(date, matcher);
	}

	if (typeof matcher === 'object') {
		const m = matcher as {
			before?: Date;
			after?: Date;
			from?: Date;
			to?: Date;
		};
		if (m.before && date < startOfDay(m.before)) return true;
		if (m.after && date > endOfDay(m.after)) return true;
		if (m.from && m.to) {
			const start = startOfDay(m.from);
			const end = endOfDay(m.to);
			if (date >= start && date <= end) return true;
		}
	}

	return false;
}

function sameDay(a: Date, b: Date): boolean {
	return (
		a.getFullYear() === b.getFullYear() &&
		a.getMonth() === b.getMonth() &&
		a.getDate() === b.getDate()
	);
}

function startOfDay(d: Date): Date {
	const x = new Date(d);
	x.setHours(0, 0, 0, 0);
	return x;
}

function endOfDay(d: Date): Date {
	const x = new Date(d);
	x.setHours(23, 59, 59, 999);
	return x;
}
