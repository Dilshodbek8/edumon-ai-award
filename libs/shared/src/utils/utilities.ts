import {
	addMinutes,
	addMonths,
	endOfDay,
	format,
	formatDistance,
	formatDistanceStrict,
	isValid,
	type Locale,
	startOfMonth,
} from 'date-fns';
import { enUS, ru, uz } from 'date-fns/locale';
import type { FormEvent } from 'react';

export const mainDateFormatPrefix = 'dd.MM.yyyy';

export const isValidDate = (date: unknown): date is Date => {
	return (
		date instanceof Date &&
		Object.prototype.toString.call(date) === '[object Date]' &&
		!Number.isNaN(date.getTime()) &&
		date.getTime() !== 0
	);
};

export function formatDateLocal(dateInput: string | Date): string {
	if (!dateInput) return '';

	const date = dateInput instanceof Date ? dateInput : new Date(dateInput);

	if (!isValidDate(date)) return '';

	return format(date, mainDateFormatPrefix);
}

/**
 * Read a calendar day stored in UTC ("the user picked May 11" → backend
 * holds `2026-05-11T23:59:59.999Z`) and reconstruct it in local time without
 * crossing the day boundary. The salary date picker writes
 * `Date.UTC(y, m, d, 23, 59, 59, 999)` for the end of day; naive parsing in
 * a positive TZ pushes that to the next local day. Use this whenever a UTC
 * ISO came from `toUtcCalendarStart` / `toUtcCalendarEnd`.
 */
export function fromUtcCalendarDate(
	iso: string | Date | null | undefined,
): Date | undefined {
	if (!iso) return undefined;
	const d = iso instanceof Date ? iso : new Date(iso);
	if (!isValidDate(d)) return undefined;
	return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/**
 * Format a stored UTC calendar day for display (dd.MM.yyyy). Pairs with
 * `fromUtcCalendarDate` — always renders the same calendar day the user
 * picked, regardless of viewer timezone.
 */
export function formatUtcCalendarDate(
	iso: string | Date | null | undefined,
): string {
	const d = fromUtcCalendarDate(iso);
	return d ? format(d, mainDateFormatPrefix) : '';
}

export function formatLocalizedDate(
	date: string | Date | number,
	locale?: Locale,
) {
	const dateFormat = 'MMM d, yyyy';
	const parsedDate =
		typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;

	return format(parsedDate, dateFormat, { locale });
}

export const handleValidInput = (event: FormEvent<HTMLInputElement>) => {
	const target = event.target as HTMLInputElement;
	const value = target.value;
	if (!Number.isNaN(Number(value))) {
		target.value = value;
	} else {
		target.value = value.slice(0, value.length - 1);
	}
};

export function formatCreatedAtWithTimeMinutes(createdAt: string) {
	const dateObj = new Date(createdAt);
	return isValid(dateObj)
		? format(dateObj, `${mainDateFormatPrefix} • HH:mm`)
		: 'Invalid date';
}

export function formatNumberWithSpace(
	num: number,
): string | undefined | number {
	if (!num) return 0;
	return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export const getDefaultDateRange = () => {
	const now = new Date();
	const from_date = startOfMonth(now);
	const to_date = endOfDay(now);

	return {
		from_date,
		to_date,
	};
};

export function hasTruthyValues(obj: Record<string, any>): boolean {
	// Handle null or undefined input
	if (obj == null) return false;

	// Handle empty object
	if (Object.keys(obj).length === 0) return false;

	// Check for at least one truthy value
	for (const key in obj) {
		// biome-ignore lint/suspicious/noPrototypeBuiltins: <unresolved>
		if (obj.hasOwnProperty(key) && obj[key]) {
			return true;
		}
	}

	return false;
}

// Convert camelCase to snake_case string
export function toCamelCase(str: string): string {
	return str
		.split(/[-_\s]+/)
		.map((word, index) =>
			index === 0
				? word.toLowerCase()
				: word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
		)
		.join('');
}

export const localeMap: Record<string, Locale> = {
	uz: uz,
	ru: ru,
	en: enUS,
};

// That function returns difference between two dates
export function formatCreatedAt(x: string, lang = 'uz') {
	const value = formatDistance(x, new Date(), {
		addSuffix: true,
		locale: localeMap[lang],
	});
	return value;
}

export function formatCreatedAtWithTime(x: string) {
	const date = new Date(x);
	const formattedTime = date.toLocaleTimeString('en-US', {
		hour: '2-digit',
		minute: '2-digit',
		hour12: false,
	});

	return formattedTime;
}

export function handleBeforeUnload(
	event: BeforeUnloadEvent,
	conditionTrue: boolean,
) {
	if (conditionTrue) {
		event.preventDefault();
		return (event.returnValue = "Saqlanmagan o'zgarishlar mavjud");
	}
	return null;
}

export function removeFalseFields<T extends Record<string, any>>(
	obj: T,
): Partial<T> {
	const result: Partial<T> = { ...obj };

	Object.keys(result).forEach((key) => {
		if (!result[key] || result[key] === '') {
			delete result[key];
		}
	});

	return result;
}

export function removeFalseFieldsFromArr<T extends Record<string, any>>(
	arr: T[],
) {
	const filteredArray = arr
		.map((obj) => {
			const result: Partial<T> = { ...obj };

			// Remove keys with false values (e.g., empty strings, null, undefined)
			Object.keys(result).forEach((key) => {
				if (
					result[key] === '' ||
					result[key] === null ||
					result[key] === undefined
				) {
					delete result[key];
				}
			});

			// Return the object only if it has some keys left (not an empty object)
			return Object.keys(result).length > 0 ? result : undefined;
		})
		.filter((obj) => obj !== undefined); // Filter out undefined values (empty objects)

	// If the array is empty after filtering, return undefined
	return filteredArray.length > 0 ? filteredArray : undefined;
}

export function convertMonthsToYears(months: number, locales = 'uz'): string {
	const startDate = new Date(); // Current date
	const endDate = addMonths(startDate, months); // Future date after adding months

	const years = Math.floor(months / 12);
	const remainingMonths = months % 12;

	const locale = locales === 'uz' ? uz : locales === 'ru' ? ru : enUS;

	if (years === 0) {
		// If less than 1 year, return only the months
		return formatDistanceStrict(startDate, endDate, {
			locale,
			unit: 'month',
		});
	}
	if (remainingMonths === 0) {
		// If there are no remaining months, return only the years
		return formatDistanceStrict(startDate, endDate, {
			locale,
			unit: 'year',
		});
	}
	// Return both years and months when applicable
	const yearsPart = formatDistanceStrict(
		startDate,
		addMonths(startDate, years * 12),
		{
			locale,
			unit: 'year',
		},
	);
	const monthsPart = formatDistanceStrict(
		addMonths(startDate, years * 12),
		endDate,
		{
			locale,
			unit: 'month',
		},
	);

	return `${yearsPart} - ${monthsPart}`;
}

export function convertMinutesToTime(minutes: number, locales = 'uz'): string {
	const startDate = new Date();
	const endDate = addMinutes(startDate, minutes);

	const hours = Math.floor(minutes / 60);
	const locale = locales === 'uz' ? uz : locales === 'ru' ? ru : enUS;
	const remainingMinutes = minutes % 60;

	if (hours === 0) {
		return formatDistanceStrict(startDate, endDate, {
			locale,
			unit: 'minute',
		});
	}
	if (remainingMinutes === 0) {
		return formatDistanceStrict(startDate, endDate, {
			locale,
			unit: 'hour',
		});
	}
	const hoursPart = formatDistanceStrict(
		startDate,
		addMinutes(startDate, hours * 60),
		{
			locale,
			unit: 'hour',
		},
	);
	const minutesPart = formatDistanceStrict(
		addMinutes(startDate, hours * 60),
		endDate,
		{
			locale,
			unit: 'minute',
		},
	);

	return `${hoursPart} and ${minutesPart}`;
}

export function downloadFilePdfFromBase64(
	base64String: string,
	fileName = 'file.pdf',
) {
	const byteCharacters = atob(base64String);
	const byteNumbers = new Array(byteCharacters.length);
	for (let i = 0; i < byteCharacters.length; i++) {
		byteNumbers[i] = byteCharacters.charCodeAt(i);
	}
	const byteArray = new Uint8Array(byteNumbers);
	const blob = new Blob([byteArray], { type: 'application/pdf' });

	// Create a link element, set its href to the Blob, and trigger the download
	const link = document.createElement('a');
	link.href = URL.createObjectURL(blob);
	link.download = fileName; // File name
	document.body.appendChild(link);
	link.click();

	// Clean up and remove the link
	document.body.removeChild(link);
}

export function checkEmailIsValid(email: string) {
	if (!email) return true;
	const re =
		/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

	return re.test(String(email).toLowerCase());
}

export function capitalize(str: string): string {
	if (typeof str !== 'string' || str.length === 0) {
		return '';
	}
	return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function cannotSetBeforeToday(date: Date) {
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	if (date.getTime() >= today.getTime()) return false;

	return true;
}

// Webpack's DefinePlugin (used by Next.js to inline NEXT_PUBLIC_*) only
// replaces *literal* `process.env.NEXT_PUBLIC_FOO` references. A computed
// access like `process.env['NEXT_PUBLIC_' + keyword]` survives unchanged
// and resolves to `undefined` in the browser, so we hand-roll the lookup
// table with literal accesses for every keyword we actually use. The
// `typeof process` guard keeps the module loadable in Vite, where
// `process` is not defined at runtime and no compile-time replacement
// happens.
const nextEnv: Record<string, string | undefined> =
	typeof process !== 'undefined' && process.env
		? {
				BASE_URL: process.env.NEXT_PUBLIC_BASE_URL,
				SOCKET_URL: process.env.NEXT_PUBLIC_SOCKET_URL,
				ENVIRONMENT: process.env.NEXT_PUBLIC_ENVIRONMENT,
			}
		: {};

export const getEnvironmentVariable = (keyword: string): string => {
	// Vite ships `import.meta.env` as a real runtime object, so dynamic
	// keys are fine here.
	if (
		typeof import.meta !== 'undefined' &&
		import.meta.env &&
		import.meta.env[`VITE_${keyword}`]
	) {
		const value = import.meta.env[`VITE_${keyword}`];
		if (typeof value === 'string') {
			return value;
		}
	}

	const nextValue = nextEnv[keyword];
	if (typeof nextValue === 'string' && nextValue.length > 0) {
		return nextValue;
	}

	return 'https://edumon.uz';
};

export function parseJSON<T>(input: T): T {
	if (typeof input === 'string') return JSON.parse(input as string);
	return input;
}

export function isUploadedFileApplicable(mimeType: string): boolean {
	if (mimeType?.startsWith('application/')) return true;
	return false;
}
export function createMessageFromTemplate(
	template: string,
	placeholders: Record<string, string>,
): string {
	if (!template) return '';
	let message = template;

	for (const [placeholder, value] of Object.entries(placeholders)) {
		// Escape special regex chars and match {PLACEHOLDER}
		const regex = new RegExp(`\\{${placeholder}\\}`, 'g');
		message = message.replace(regex, value || '');
	}

	return message;
}
