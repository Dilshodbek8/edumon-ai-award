import { useDeviceWidth, useOutsideAlerter } from '@esm-front/shared/hooks';
import type {
	SidebarProfileMenuProps,
	SideRoute,
} from '@esm-front/shared/interface';
import type { Permission, UserDataProps } from '@esm-front/shared/types';
import { type FC, memo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { useSidebar } from '../../store';
import { SideLanguageSwitcher } from './side-lang-switcher';
import { SidebarHeader } from './sidebar-header';
import { RenderItems } from './sidebar-render-items';
import { SidebarUser } from './sidebar-user';

interface SidebarProps {
	sidebarRoutes: SideRoute[];
	userData?: UserDataProps | undefined;
	availablePermissions?: Permission[];
	className?: string;
	profileMenuItems: SidebarProfileMenuProps[];
}

const PageSidebarComponent: FC<SidebarProps> = ({
	sidebarRoutes,
	userData,
	availablePermissions,
	className,
	profileMenuItems,
}) => {
	const { t } = useTranslation();
	const sideRef = useRef<HTMLDivElement>(null);
	const sidebarStore = useSidebar();
	const { isMobile } = useDeviceWidth();

	useOutsideAlerter({
		ref: sideRef,
		handler: () => {
			if (isMobile) sidebarStore?.setIsOpen(false);
		},
	});

	return (
		<div
			ref={sideRef}
			className={cn(
				'no-scrollbar fixed inset-0 z-50 h-screen max-h-screen w-full min-w-64 max-w-72 overflow-y-auto bg-slate-900 pb-5 text-white duration-200 lg:relative',
				className,
				{
					'-ml-72': !sidebarStore?.isOpen,
					'-ml-0': sidebarStore?.isOpen,
				},
			)}
		>
			<SidebarHeader userData={userData} menu={profileMenuItems || []} />
			<SidebarUser userData={userData} />

			<main className="px-4">
				<RenderItems
					sidebarRoutes={sidebarRoutes}
					availablePermissions={availablePermissions || []}
				/>
			</main>
			<div className="mt-6 responsive-mobile:block hidden px-4">
				<h3 className="mx-2 mt-4 mb-2 text-indigo-400 text-xs tracking-widest">
					{t('Til sozlamalari')}
				</h3>
				<SideLanguageSwitcher />
			</div>
		</div>
	);
};

export const PageSidebar = memo(PageSidebarComponent);
