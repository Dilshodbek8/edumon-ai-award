import type { Permission } from '@esm-front/shared/types';
import type { JSX } from 'react';

export type SidebarMenuItemProps = {
	id: string;
	title: string;
	icon?: JSX.Element;
	path?: string;
	permissions?: Permission[];
	children?: SidebarMenuItemProps[];
	disabled?: boolean;
};

export type SideRoute = {
	id: string;
	title: string;
	description?: string;
	menu: SidebarMenuItemProps[];
};

export type SidebarProfileMenuProps = {
	label: string;
	path: string;
	icon?: JSX.Element;
	shortcut?: string;
};
