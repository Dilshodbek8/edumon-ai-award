import type { LucideIcon } from 'lucide-react';

export interface SidebarItem {
	title: string;
	url: string;
	items: {
		title: string;
		url: string;
	}[];
	isActive?: boolean;
	icon: LucideIcon;
}
