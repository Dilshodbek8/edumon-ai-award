import type { TFunction } from 'i18next';
import { routePaths } from '../routes/route-paths';

export type NavigationItem = {
	id: string;
	title: string;
	href: (typeof routePaths)[keyof typeof routePaths];
	subMenu?: NavigationItem[];
};

export function generateNavigation(t: TFunction): NavigationItem[] {
	const pageNavigation: NavigationItem[] = [
		{
			id: '/dashboard',
			title: t('Boshqaruv paneli'),
			href: routePaths?.dashboard,
		},
		{
			id: 'groups',
			title: t('Guruhlar'),
			href: routePaths?.groups,
		},
		{
			id: 'vocabulary',
			title: t("Lug'at"),
			href: routePaths?.vocabulary,
		},
		{
			id: 'schedule',
			title: t('Dars jadvali'),
			href: routePaths?.schedule,
		},
		{
			id: 'products',
			title: t('Mahsulotlar'),
			href: routePaths?.market,
		},
		{
			id: 'resources',
			title: t('Resurslar'),
			href: routePaths?.resources,
		},
		{
			id: 'messages',
			title: t('Xabarlar'),
			href: routePaths?.messages,
		},
		// {
		// 	id: 'ai-tutor',
		// 	title: t('AI-ustoz'),
		// 	href: routePaths?.aiTutorCreate,
		// },
	];

	return pageNavigation;
}
