import { describe, expect, it, vi } from 'vitest';
import {
	getInitData,
	getSafeAreaInsets,
	haptic,
	isInsideTelegram,
	markReady,
	syncSafeAreaToCSS,
	tg,
} from './telegram-mini-app';

describe('telegram-mini-app outside Telegram', () => {
	// jsdom gives us a window with no Telegram global — exactly the shape
	// a normal browser presents. Every helper must degrade, not throw.

	it('tg() returns null', () => {
		expect(tg()).toBeNull();
	});

	it('isInsideTelegram() is false', () => {
		expect(isInsideTelegram()).toBe(false);
	});

	it('getInitData() returns null', () => {
		expect(getInitData()).toBeNull();
	});

	it('markReady() does not throw', () => {
		expect(() => markReady()).not.toThrow();
	});

	it('haptics do not throw', () => {
		expect(() => haptic.impact('light')).not.toThrow();
		expect(() => haptic.notify('success')).not.toThrow();
		expect(() => haptic.select()).not.toThrow();
	});

	it('getSafeAreaInsets() returns zeroes', () => {
		expect(getSafeAreaInsets()).toEqual({
			top: 0,
			right: 0,
			bottom: 0,
			left: 0,
		});
	});

	it('syncSafeAreaToCSS() returns a callable unsubscribe', () => {
		const unsub = syncSafeAreaToCSS();
		expect(typeof unsub).toBe('function');
		expect(() => unsub()).not.toThrow();
	});
});

describe('telegram-mini-app inside Telegram', () => {
	it('reads initData and reports being inside', () => {
		const fakeWebApp = {
			initData: 'auth_date=1&hash=abc',
			initDataUnsafe: { user: { id: 7 } },
			contentSafeAreaInset: { top: 10, right: 0, bottom: 34, left: 0 },
			onEvent: vi.fn(),
			offEvent: vi.fn(),
		};
		vi.stubGlobal('Telegram', { WebApp: fakeWebApp });

		expect(isInsideTelegram()).toBe(true);
		expect(getInitData()).toBe('auth_date=1&hash=abc');
		expect(getSafeAreaInsets().bottom).toBe(34);

		vi.unstubAllGlobals();
	});

	it('syncSafeAreaToCSS publishes insets onto :root', () => {
		const fakeWebApp = {
			initData: 'x',
			contentSafeAreaInset: { top: 12, right: 0, bottom: 20, left: 0 },
			onEvent: vi.fn(),
			offEvent: vi.fn(),
		};
		vi.stubGlobal('Telegram', { WebApp: fakeWebApp });

		const unsub = syncSafeAreaToCSS();

		expect(document.documentElement.style.getPropertyValue('--tg-safe-top')).toBe(
			'12px',
		);
		expect(
			document.documentElement.style.getPropertyValue('--tg-safe-bottom'),
		).toBe('20px');

		unsub();
		vi.unstubAllGlobals();
	});
});
