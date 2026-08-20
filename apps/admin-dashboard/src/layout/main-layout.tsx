import { UserAccessLevelEnum } from '@esm-front/shared/enum';
import { PageSidebar } from '@esm-front/shared-ui';
import type { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import Header from '../components/Header';
import sidebarProfileMenu from '../constants/sidebar-profile-menu';
import { getSidebarRoutes } from '../constants/sidebarRoutes';
import useUserStore from '../store/useUserDataStore';

interface MainLayoutProps {
	children: ReactNode;
}

const MainLayout: FC<MainLayoutProps> = ({ children }) => {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const sidebarProfileMenuItems = sidebarProfileMenu(t);

	const sidebarRoutes = getSidebarRoutes(t);

	// SUPER_ADMIN and business owners bypass per-menu permission gating —
	// SidebarHelper.filterMenu treats an empty array as "show all".
	const bypassPermissions =
		userData?.isBusinessOwner ||
		userData?.user_role?.type === UserAccessLevelEnum.SUPER_ADMIN;

	return (
		<div className="flex h-screen">
			<PageSidebar
				sidebarRoutes={sidebarRoutes}
				userData={userData}
				availablePermissions={
					bypassPermissions ? [] : (userData?.user_permissions ?? [])
				}
				profileMenuItems={sidebarProfileMenuItems}
			/>
			<main className="relative flex w-full flex-col overflow-y-auto h-screen">
				<div className="border-b">
					<Header />
				</div>
				{children}
			</main>
		</div>
	);
};

export default MainLayout;
