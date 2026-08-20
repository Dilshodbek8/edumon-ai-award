import { tryParseInput, isDateDisabled } from './date-picker-utils';

describe('tryParseInput', () => {
	it('returns a Date for a valid dd.MM.yyyy string', () => {
		const result = tryParseInput('12.03.2010');
		expect(result).toBeInstanceOf(Date);
		expect(result?.getFullYear()).toBe(2010);
		expect(result?.getMonth()).toBe(2); // March = index 2
		expect(result?.getDate()).toBe(12);
	});

	it('returns null for a string that does not match the format', () => {
		expect(tryParseInput('')).toBeNull();
		expect(tryParseInput('12.03')).toBeNull();
		expect(tryParseInput('12.03.20')).toBeNull();
		expect(tryParseInput('2010-03-12')).toBeNull();
		expect(tryParseInput('12/03/2010')).toBeNull();
		expect(tryParseInput('abc.de.fghi')).toBeNull();
	});

	it('returns null for a format-matching but impossible date', () => {
		expect(tryParseInput('32.01.2020')).toBeNull(); // day 32
		expect(tryParseInput('29.02.2021')).toBeNull(); // non-leap Feb 29
		expect(tryParseInput('01.13.2020')).toBeNull(); // month 13
	});

	it('accepts a leap-year Feb 29', () => {
		const result = tryParseInput('29.02.2020');
		expect(result).toBeInstanceOf(Date);
		expect(result?.getMonth()).toBe(1);
		expect(result?.getDate()).toBe(29);
	});

	it('returns null when date is rejected by a function calendarDisabled', () => {
		const noFuture = (date: Date) => date > new Date('2026-04-10');
		expect(tryParseInput('01.01.2030', noFuture)).toBeNull();
		expect(tryParseInput('01.01.2020', noFuture)).toBeInstanceOf(Date);
	});

	it('returns a Date normalized to midnight local time', () => {
		const result = tryParseInput('12.03.2010');
		expect(result).toBeInstanceOf(Date);
		expect(result?.getHours()).toBe(0);
		expect(result?.getMinutes()).toBe(0);
		expect(result?.getSeconds()).toBe(0);
		expect(result?.getMilliseconds()).toBe(0);
	});
});

describe('isDateDisabled', () => {
	const d = (iso: string) => new Date(iso);

	it('returns false when matcher is undefined', () => {
		expect(isDateDisabled(d('2020-01-15'), undefined)).toBe(false);
	});

	it('handles function matchers', () => {
		expect(isDateDisabled(d('2030-01-01'), (x) => x > d('2026-01-01'))).toBe(
			true,
		);
		expect(isDateDisabled(d('2020-01-01'), (x) => x > d('2026-01-01'))).toBe(
			false,
		);
	});

	it('handles { before } matcher (date strictly before the given date is disabled)', () => {
		expect(isDateDisabled(d('2020-01-01'), { before: d('2021-01-01') })).toBe(
			true,
		);
		expect(isDateDisabled(d('2022-01-01'), { before: d('2021-01-01') })).toBe(
			false,
		);
		// boundary day itself is NOT disabled ("strictly before")
		expect(isDateDisabled(d('2021-01-01'), { before: d('2021-01-01') })).toBe(
			false,
		);
	});

	it('handles { after } matcher', () => {
		expect(isDateDisabled(d('2022-01-01'), { after: d('2021-01-01') })).toBe(
			true,
		);
		expect(isDateDisabled(d('2020-01-01'), { after: d('2021-01-01') })).toBe(
			false,
		);
		// boundary day itself is NOT disabled ("strictly after")
		expect(isDateDisabled(d('2021-01-01'), { after: d('2021-01-01') })).toBe(
			false,
		);
	});

	it('handles { from, to } range matcher (inclusive)', () => {
		const range = { from: d('2021-01-10'), to: d('2021-01-20') };
		expect(isDateDisabled(d('2021-01-15'), range)).toBe(true);
		expect(isDateDisabled(d('2021-01-10'), range)).toBe(true);
		expect(isDateDisabled(d('2021-01-20'), range)).toBe(true);
		expect(isDateDisabled(d('2021-01-09'), range)).toBe(false);
		expect(isDateDisabled(d('2021-01-21'), range)).toBe(false);
	});

	it('handles { from, to } single-day range (from === to)', () => {
		const oneDay = { from: d('2021-01-15'), to: d('2021-01-15') };
		expect(isDateDisabled(d('2021-01-15'), oneDay)).toBe(true);
		expect(isDateDisabled(d('2021-01-14'), oneDay)).toBe(false);
		expect(isDateDisabled(d('2021-01-16'), oneDay)).toBe(false);
	});

	it('handles an exact Date matcher', () => {
		expect(isDateDisabled(d('2021-01-15'), d('2021-01-15'))).toBe(true);
		expect(isDateDisabled(d('2021-01-16'), d('2021-01-15'))).toBe(false);
	});

	it('handles an array of matchers (any-match)', () => {
		const matchers = [
			{ before: d('2020-01-01') },
			{ from: d('2021-06-01'), to: d('2021-06-30') },
		];
		expect(isDateDisabled(d('2019-01-01'), matchers)).toBe(true);
		expect(isDateDisabled(d('2021-06-15'), matchers)).toBe(true);
		expect(isDateDisabled(d('2021-07-01'), matchers)).toBe(false);
	});
});
