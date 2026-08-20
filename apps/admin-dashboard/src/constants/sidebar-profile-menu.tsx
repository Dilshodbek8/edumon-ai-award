import type { SidebarProfileMenuProps } from '@esm-front/shared/interface';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import type { TFunction } from 'i18next';
import { UserIcon } from 'lucide-react';

const sidebarProfileMenu = (t: TFunction): SidebarProfileMenuProps[] => {
	return [
		{
			label: t('Profil'),
			path: '/profile',
			icon: <UserIcon size={ACTIONS_ICON_SIZE * 1.1} />,
			shortcut: '⇧⌘P',
		},
	];
};

export default sidebarProfileMenu;
