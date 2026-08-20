import { ErrorBoundary } from '@esm-front/shared-ui';
import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { MainHeader } from '../components/common/header';
import StudentTelegram from '../components/telegram';
import { syncSafeAreaToCSS } from '@esm-front/shared/utils';
import { BottomTabs } from './bottom-tabs';
import { DefaultPasswordBanner } from './default-password-banner';

const MainLayout = () => {
	// Publish Telegram's safe-area insets onto :root as CSS custom props
	// (--tg-safe-top/right/bottom/left). Consumed by global utilities like
	// --safe-bottom in globals.css. No-op outside Telegram. Mounted once
	// at the top of the protected layout so every page benefits.
	useEffect(() => syncSafeAreaToCSS(), []);

	return (
		<ErrorBoundary>
			<StudentTelegram />
			<MainHeader />
			<DefaultPasswordBanner />
			<main
				className="relative overflow-y-auto max-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-gray-900 md:!pb-0"
				style={{ paddingBottom: 'var(--mobile-content-bottom)' }}
			>
				<Outlet />
			</main>
			<BottomTabs />
		</ErrorBoundary>
	);
};

export default MainLayout;
