import { describe, expect, it } from 'vitest';
import { formatTokens, monthToDateRange } from './utils';

describe('formatTokens', () => {
	it('groups thousands', () => {
		expect(formatTokens(1234567)).toBe('1,234,567');
	});
	it('dashes null', () => {
		expect(formatTokens(null)).toBe('—');
	});
});

describe('monthToDateRange', () => {
	it('starts at the 1st of the month and ends now', () => {
		const now = new Date(2026, 5, 26, 14, 30); // 2026-06-26 (month is 0-based)
		const { from, to } = monthToDateRange(now);
		const fromD = new Date(from);
		expect(fromD.getDate()).toBe(1);
		expect(fromD.getMonth()).toBe(5);
		expect(new Date(to).getTime()).toBe(now.getTime());
	});
});
