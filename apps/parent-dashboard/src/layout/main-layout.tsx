import {
	NotificationControllerUnreadCountRole,
	useNotificationControllerUnreadCount,
} from '@esm-front/shared';
import { type ReactNode, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { useFetchParentChildren } from '../hooks/use-fetch-parent-children';
import { useFetchParentInfo } from '../hooks/use-fetch-parent-info';
import { useApp } from '../store/app-store';
import { syncSafeAreaToCSS } from '@esm-front/shared/utils';
import { DefaultPasswordBanner } from './_components/default-password-banner';
import { BottomTabs } from './bottom-tabs';
import { Sidebar } from './sidebar';
import { TopHeader } from './top-header';

interface PageMeta {
	title: string;
	subtitle: string;
}

export function MainLayout({ children }: { children: ReactNode }) {
	const { t } = useTranslation();
	const { activeKid, parentInfo } = useApp();
	const { pathname } = useLocation();

	// Lazily fetch /auth/info?user_type=PARENT once per protected page load
	// when a token exists but parentInfo isn't in the in-memory store
	// (e.g. fresh tab, cleared cache). Auto-logouts on error.
	useFetchParentInfo();
	// Overlay just the children slice with fresh balance/coins/status from
	// the uncached `/auth/parent/children` endpoint. Runs alongside the
	// above and refetches on window focus, so a payment made elsewhere
	// becomes visible as soon as the parent returns to this tab.
	useFetchParentChildren();

	// Publish Telegram's safe-area insets onto :root as CSS custom props
	// (--tg-safe-top/right/bottom/left). Consumed by global utilities like
	// --safe-bottom in globals.css. No-op outside Telegram. Mounted once
	// at the top of the protected layout so every page benefits.
	useEffect(() => syncSafeAreaToCSS(), []);

	// Live unread-notification count for the /notifications subtitle.
	// Shares queryKey + staleTime with the Sidebar bell-badge call, so
	// React Query dedupes them into a single backing request.
	const { data: unreadResponse } = useNotificationControllerUnreadCount<{
		count: number;
	}>(
		{ role: NotificationControllerUnreadCountRole.PARENT },
		{
			query: {
				staleTime: 15_000,
				refetchOnWindowFocus: true,
			},
		},
	);
	const unreadCount = unreadResponse?.count ?? 0;

	const scopeLabel = activeKid.firstName.toUpperCase();

	// Greeting + profile subtitle pull the parent's real first/last name from
	// the API-backed store; fall back to friendly defaults when not logged in.
	const greetName =
		parentInfo?.first_name?.trim() ||
		parentInfo?.parent_profiles?.[0]?.first_name?.trim() ||
		t('mehmon');
	const profileFullName =
		(
			`${parentInfo?.first_name ?? ''} ${parentInfo?.last_name ?? ''}`.trim() ||
			`${parentInfo?.parent_profiles?.[0]?.first_name ?? ''} ${parentInfo?.parent_profiles?.[0]?.last_name ?? ''}`.trim()
		).toUpperCase() || t('PROFIL');

	const meta: Record<string, PageMeta> = {
		'/': {
			title: t('Salom, {{name}}', { name: greetName }),
			subtitle: `${t('Bosh sahifa').toUpperCase()} · ${scopeLabel}`,
		},
		'/schedule': {
			title: t('Jadval'),
			subtitle: `${t('Jadval').toUpperCase()} · ${t('Hafta').toUpperCase()} 18`,
		},
		'/progress': {
			title: t('Natijalar'),
			subtitle: `${t('Natijalar').toUpperCase()} · ${scopeLabel}`,
		},
		'/homework': {
			title: t('Vazifalar'),
			subtitle: `${t('Vazifalar').toUpperCase()} · ${scopeLabel}`,
		},
		'/finance': {
			title: t('Moliya'),
			subtitle: `${t('Moliya').toUpperCase()} · ${scopeLabel}`,
		},
		'/notifications': {
			title: t('Bildirishnomalar'),
			subtitle:
				unreadCount > 0
					? `${t('Xabarlar').toUpperCase()} · ${unreadCount} ${t("o'qilmagan").toUpperCase()}`
					: t('Xabarlar').toUpperCase(),
		},
		'/profile': {
			title: t('Profil'),
			subtitle: `${t('Profil').toUpperCase()} · ${profileFullName}`,
		},
	};

	const current = meta[pathname] ?? meta['/'];

	return (
		<div className="flex min-h-screen">
			<Sidebar />
			<main className="flex min-w-0 flex-1 flex-col">
				<TopHeader title={current.title} subtitle={current.subtitle} />
				<DefaultPasswordBanner />
				<div
					className="flex-1 md:pb-0"
					style={{ paddingBottom: 'var(--mobile-content-bottom)' }}
				>
					{children}
				</div>
			</main>
			<BottomTabs />
		</div>
	);
}
