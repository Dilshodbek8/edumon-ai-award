/**
 * Thin wrapper around the Telegram Mini App SDK
 * (https://core.telegram.org/bots/webapps).
 *
 * The SDK exposes `window.Telegram.WebApp` ONLY when the page is opened
 * inside a Telegram client (mobile, desktop, or web). In a normal browser
 * the object is `undefined`, so every helper here defends against that.
 *
 * Pattern: each helper returns `null`/`false` outside Telegram. Callers
 * decide whether to fall back gracefully.
 */
import { useEffect, useRef } from 'react';

interface TelegramWebAppUser {
	id: number;
	first_name?: string;
	last_name?: string;
	username?: string;
	language_code?: string;
}

interface TelegramThemeParams {
	bg_color?: string;
	text_color?: string;
	hint_color?: string;
	link_color?: string;
	button_color?: string;
	button_text_color?: string;
	secondary_bg_color?: string;
}

interface MainButtonParams {
	text?: string;
	color?: string;
	text_color?: string;
	is_active?: boolean;
	is_visible?: boolean;
}

interface MainButton {
	text: string;
	color: string;
	textColor: string;
	isVisible: boolean;
	isActive: boolean;
	isProgressVisible: boolean;
	setText: (text: string) => MainButton;
	onClick: (handler: () => void) => MainButton;
	offClick: (handler: () => void) => MainButton;
	show: () => MainButton;
	hide: () => MainButton;
	enable: () => MainButton;
	disable: () => MainButton;
	showProgress: (leaveActive?: boolean) => MainButton;
	hideProgress: () => MainButton;
	setParams: (params: MainButtonParams) => MainButton;
}

interface BackButton {
	isVisible: boolean;
	onClick: (handler: () => void) => BackButton;
	offClick: (handler: () => void) => BackButton;
	show: () => BackButton;
	hide: () => BackButton;
}

type ImpactStyle = 'light' | 'medium' | 'heavy' | 'soft' | 'rigid';
type NotificationType = 'error' | 'success' | 'warning';

interface HapticFeedback {
	impactOccurred: (style: ImpactStyle) => HapticFeedback;
	notificationOccurred: (type: NotificationType) => HapticFeedback;
	selectionChanged: () => HapticFeedback;
}

interface TelegramWebApp {
	initData: string;
	initDataUnsafe?: {
		user?: TelegramWebAppUser;
		auth_date?: number;
		hash?: string;
	};
	colorScheme: 'light' | 'dark';
	themeParams: TelegramThemeParams;
	isExpanded: boolean;
	viewportHeight: number;
	viewportStableHeight: number;
	safeAreaInset?: { top: number; right: number; bottom: number; left: number };
	contentSafeAreaInset?: {
		top: number;
		right: number;
		bottom: number;
		left: number;
	};
	MainButton: MainButton;
	BackButton: BackButton;
	HapticFeedback: HapticFeedback;
	ready: () => void;
	expand: () => void;
	close: () => void;
	enableClosingConfirmation: () => void;
	disableClosingConfirmation: () => void;
	onEvent: (event: string, handler: () => void) => void;
	offEvent: (event: string, handler: () => void) => void;
}

declare global {
	interface Window {
		Telegram?: {
			WebApp?: TelegramWebApp;
		};
	}
}

export const tg = (): TelegramWebApp | null => {
	if (typeof window === 'undefined') return null;
	return window.Telegram?.WebApp ?? null;
};

export const isInsideTelegram = (): boolean => {
	const w = tg();
	return Boolean(w && (w.initData || w.initDataUnsafe?.user));
};

export const getInitData = (): string | null => {
	const w = tg();
	if (!w) return null;
	return w.initData || null;
};

export const getColorScheme = (): 'light' | 'dark' | null => {
	const w = tg();
	if (!w) return null;
	return w.colorScheme;
};

export const markReady = (): void => {
	tg()?.ready();
};

export const expand = (): void => {
	tg()?.expand();
};

export const closeMiniApp = (): void => {
	tg()?.close();
};

export const onThemeChanged = (handler: () => void): (() => void) => {
	const w = tg();
	if (!w) return () => {};
	w.onEvent('themeChanged', handler);
	return () => w.offEvent('themeChanged', handler);
};

// ─────────────────────────────────────────────────────────────────────
// Viewport — Telegram fires `viewportChanged` when the keyboard opens
// or the user expands/collapses the sheet. Honor it to keep layouts
// from getting clipped behind the home-gesture bar or keyboard.
// ─────────────────────────────────────────────────────────────────────

export const getViewportHeight = (): number | null => {
	const w = tg();
	return w?.viewportStableHeight ?? w?.viewportHeight ?? null;
};

export const onViewportChanged = (handler: () => void): (() => void) => {
	const w = tg();
	if (!w) return () => {};
	w.onEvent('viewportChanged', handler);
	return () => w.offEvent('viewportChanged', handler);
};

// ─────────────────────────────────────────────────────────────────────
// Safe-area insets — newer Telegram clients expose contentSafeAreaInset
// (excludes Telegram's own chrome) and safeAreaInset (device notch +
// home-gesture bar). Sync these to CSS custom properties so layouts
// can use `padding-top: var(--safe-top)` etc.
// ─────────────────────────────────────────────────────────────────────

interface SafeAreaInsets {
	top: number;
	right: number;
	bottom: number;
	left: number;
}

export const getSafeAreaInsets = (): SafeAreaInsets => {
	const w = tg();
	const inset = w?.contentSafeAreaInset ??
		w?.safeAreaInset ?? { top: 0, right: 0, bottom: 0, left: 0 };
	return {
		top: inset.top || 0,
		right: inset.right || 0,
		bottom: inset.bottom || 0,
		left: inset.left || 0,
	};
};

/**
 * Mirror Telegram's safe-area insets onto CSS custom properties so any
 * stylesheet can reach them as `var(--tg-safe-top)` etc. Listens for
 * the Telegram `safeAreaChanged` + `contentSafeAreaChanged` events and
 * re-publishes on every change. Returns an unsubscribe.
 */
export const syncSafeAreaToCSS = (): (() => void) => {
	if (typeof document === 'undefined') return () => {};
	const apply = () => {
		const i = getSafeAreaInsets();
		const r = document.documentElement;
		r.style.setProperty('--tg-safe-top', `${i.top}px`);
		r.style.setProperty('--tg-safe-right', `${i.right}px`);
		r.style.setProperty('--tg-safe-bottom', `${i.bottom}px`);
		r.style.setProperty('--tg-safe-left', `${i.left}px`);
	};
	apply();
	const w = tg();
	if (!w) return () => {};
	w.onEvent('safeAreaChanged', apply);
	w.onEvent('contentSafeAreaChanged', apply);
	w.onEvent('viewportChanged', apply);
	return () => {
		w.offEvent('safeAreaChanged', apply);
		w.offEvent('contentSafeAreaChanged', apply);
		w.offEvent('viewportChanged', apply);
	};
};

// ─────────────────────────────────────────────────────────────────────
// Haptic feedback — three flavors, all no-op outside Telegram. Use
// liberally on action confirmations; they're free and feel premium.
// ─────────────────────────────────────────────────────────────────────

export const haptic = {
	impact: (style: ImpactStyle = 'light') => {
		tg()?.HapticFeedback?.impactOccurred(style);
	},
	notify: (type: NotificationType) => {
		tg()?.HapticFeedback?.notificationOccurred(type);
	},
	select: () => {
		tg()?.HapticFeedback?.selectionChanged();
	},
};

// ─────────────────────────────────────────────────────────────────────
// MainButton — Telegram's sticky bottom CTA. Pre-styled by Telegram so
// it looks native. One main button per screen at a time. Pages opt in
// via `useTelegramMainButton(...)`.
// ─────────────────────────────────────────────────────────────────────

interface UseMainButtonOptions {
	text: string;
	onClick: () => void;
	color?: string;
	textColor?: string;
	visible?: boolean;
	active?: boolean;
}

/**
 * Show Telegram's native MainButton while the component is mounted, and
 * automatically hide it on unmount. Outside Telegram this is a no-op.
 *
 * The handler is wrapped in a ref so it can change without resubscribing
 * — keeps the binding stable when the page re-renders.
 */
export const useTelegramMainButton = (
	options: UseMainButtonOptions | null,
): void => {
	const handlerRef = useRef<(() => void) | null>(null);
	handlerRef.current = options?.onClick ?? null;

	useEffect(() => {
		const w = tg();
		if (!w || !options) return;
		const button = w.MainButton;
		button.setText(options.text);
		button.setParams({
			color: options.color,
			text_color: options.textColor,
			is_visible: options.visible !== false,
			is_active: options.active !== false,
		});
		const fire = () => handlerRef.current?.();
		button.onClick(fire);
		if (options.visible !== false) button.show();
		return () => {
			button.offClick(fire);
			button.hide();
		};
		// We intentionally re-subscribe when text/color changes (other
		// fields are handled via setParams which is idempotent).
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [options?.text, options?.color, options?.textColor, options?.visible]);
};

// ─────────────────────────────────────────────────────────────────────
// BackButton — Telegram's native top-left back arrow. Useful on modals
// and detail pages where you want the user to escape without a custom
// X button cluttering the page.
// ─────────────────────────────────────────────────────────────────────

export const useTelegramBackButton = (onBack: (() => void) | null): void => {
	const handlerRef = useRef<(() => void) | null>(null);
	handlerRef.current = onBack;

	useEffect(() => {
		const w = tg();
		if (!w || !onBack) return;
		const button = w.BackButton;
		const fire = () => handlerRef.current?.();
		button.onClick(fire);
		button.show();
		return () => {
			button.offClick(fire);
			button.hide();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [Boolean(onBack)]);
};
