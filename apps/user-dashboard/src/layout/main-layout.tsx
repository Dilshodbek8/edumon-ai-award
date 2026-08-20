import { syncSafeAreaToCSS } from '@esm-front/shared/utils';
import { PageSidebar, SubscriptionPaymentAlert } from '@esm-front/shared-ui';
import { type FC, type ReactNode, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { CommandMenu } from '../components/command/command-menu';
import Header from '../components/header';
import StaffTelegram from '../components/telegram';
import getSidebarRoutes from '../constants/sidebar-menu';
import sidebarProfileMenu from '../constants/sidebar-profile-menu';
import useUserStore from '../store/useUserDataStore';
import { DefaultPasswordBanner } from './default-password-banner';

interface Props {
	children: ReactNode;
}

const MainLayout: FC<Props> = ({ children }) => {
	const { userData, userUpdate } = useUserStore();
	const { t } = useTranslation();

	// Publish Telegram's safe-area insets onto :root as CSS custom props
	// (--tg-safe-*). Consumed by --safe-* in globals.css. No-op outside
	// Telegram. Mounted once at the top of the protected layout.
	useEffect(() => syncSafeAreaToCSS(), []);

	const sidebarMenuProfileItems = useMemo(() => sidebarProfileMenu(t), [t]);
	const sidebarRoutes = useMemo(() => getSidebarRoutes(t), [t]);

	// Ensure all enum values are strings before passing to components
	const safeUserData = useMemo(
		() => (userData ? JSON.parse(JSON.stringify(userData)) : undefined),
		[userData],
	);

	return (
		<div className="flex h-screen">
			<StaffTelegram />
			<SubscriptionPaymentAlert userData={safeUserData} userUpdate={userUpdate} />
			<PageSidebar
				sidebarRoutes={sidebarRoutes}
				userData={safeUserData}
				availablePermissions={
					userData?.isBusinessOwner ? [] : (userData?.user_permissions ?? [])
				}
				profileMenuItems={sidebarMenuProfileItems}
			/>
			<CommandMenu />
			<main className="relative flex w-full flex-col overflow-y-auto h-screen">
				<div className="sticky top-0 z-40 border-b bg-background">
					<Header />
					<DefaultPasswordBanner />
				</div>
				{children}
			</main>
		</div>
	);
};

export default MainLayout;
