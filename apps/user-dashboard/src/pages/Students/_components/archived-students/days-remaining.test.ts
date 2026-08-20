import { describe, expect, it } from 'vitest';
import { ARCHIVE_RETENTION_DAYS, daysRemaining } from './days-remaining';

const daysAgo = (n: number) =>
	new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();

describe('daysRemaining', () => {
	it('mirrors the backend retention window', () => {
		expect(ARCHIVE_RETENTION_DAYS).toBe(60);
	});

	it('reports the full window for a fresh archive', () => {
		expect(daysRemaining(daysAgo(0))).toBe(60);
	});

	it('counts down as the archive ages', () => {
		expect(daysRemaining(daysAgo(20))).toBe(40);
	});

	it('reports 1 on the final day', () => {
		expect(daysRemaining(daysAgo(59))).toBe(1);
	});

	// Overdue rows just wait for the next nightly sweep; never show a negative.
	it('never goes negative once overdue', () => {
		expect(daysRemaining(daysAgo(90))).toBe(0);
	});

	it('accepts a Date as well as an ISO string', () => {
		expect(daysRemaining(new Date(Date.now() - 10 * 86_400_000))).toBe(50);
	});

	// A row archived before archived_at existed would otherwise render NaN.
	it('falls back to the full window for an unparseable date', () => {
		expect(daysRemaining('not-a-date')).toBe(60);
	});
});
