import type { SideRoute } from '@esm-front/shared/interface';
import type { UserDataProps } from '@esm-front/shared/types';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { UserCircle } from 'lucide-react';
import { PageSidebar } from '../../../ui/sidebar';
import { Header } from '../header';

interface DemoLayoutProps {
	children: React.ReactNode;
	sidebarRoutes: Array<SideRoute>;
	currentUser: UserDataProps;
}

export const DemoLayout = ({
	children,
	sidebarRoutes,
	currentUser,
}: DemoLayoutProps) => {
	const menu = [
		{
			label: 'Profile',
			path: '/profile',
			shortcut: 'Ctrl+P',
			icon: <UserCircle size={ACTIONS_ICON_SIZE} />,
		},
	];

	return (
		<div className="flex transition-all">
			<PageSidebar
				sidebarRoutes={sidebarRoutes}
				userData={currentUser}
				profileMenuItems={menu}
				availablePermissions={currentUser.user_permissions}
			/>
			<main className="flex h-screen w-full flex-col overflow-auto">
				<div className="border-b">
					<Header />
				</div>
				<div className="mx-0 h-full overflow-auto bg-background">{children}</div>
			</main>
		</div>
	);
};
