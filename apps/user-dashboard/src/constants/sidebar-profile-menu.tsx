import type { SidebarProfileMenuProps } from '@esm-front/shared/interface';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import type { TFunction } from 'i18next';
import { HandshakeIcon } from 'lucide-react';

const sidebarProfileMenu = (t: TFunction): SidebarProfileMenuProps[] => {
	return [
		{
			label: t('Plan boshqaruvi'),
			path: '/settings?current=manage-plans&active=plan-management',
			icon: <HandshakeIcon size={ACTIONS_ICON_SIZE * 1.1} />,
			shortcut: 'Ctrl+Shift+M',
		},
	];
};

export default sidebarProfileMenu;
