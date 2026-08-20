import { CombinedPermissions } from '@esm-front/shared/enum';
import type { SideRoute } from '@esm-front/shared/interface';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import {
	BookType,
	Bot,
	Building2,
	ClipboardList,
	KeySquare,
	Languages,
	ListIcon,
	MapIcon,
	MessageSquareWarning,
	Newspaper,
	PlaneIcon,
	Settings,
	UserCog,
	Users,
} from 'lucide-react';

export const getSidebarRoutes = (t: (key: string) => string): SideRoute[] => [
	{
		id: '1',
		title: t('Asosiy'),
		menu: [
			{
				id: 'organization',
				title: t('Tashkilotlar'),
				icon: <Building2 size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/organizations',
				permissions: [CombinedPermissions.READ_ORGANIZATION],
			},
			{
				id: 'users',
				title: t('Foydalanuvchilar'),
				icon: <Users size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/users',
				permissions: [CombinedPermissions.READ_USER],
			},
			{
				id: 'request-demo',
				title: t('Murojaatlar'),
				icon: <Building2 size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/request-demo',
				permissions: [CombinedPermissions.READ_REQUEST_DEMO],
			},
			{
				id: 'client-feedback',
				title: t('Mijoz murojaatlari'),
				icon: <MessageSquareWarning size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/client-feedback',
				permissions: [CombinedPermissions.READ_REQUEST_DEMO],
			},
		],
	},

	{
		id: '2',
		title: t("O'quv materiallar"),
		menu: [
			{
				id: 'tests',
				title: t('Testlar'),
				icon: <ClipboardList size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/tests',
				permissions: [CombinedPermissions.READ_TEST],
			},
			{
				id: 'resources',
				title: t("O'quv materiallar"),
				icon: <BookType size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/resources',
				permissions: [CombinedPermissions.READ_RESOURCE],
			},
			{
				id: 'vocabulary-cards',
				title: t("Lug'at kartochkalari"),
				icon: <Languages size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/vocabulary-cards',
				permissions: [CombinedPermissions.READ_VOCABULARY_CARD],
			},
		],
	},

	{
		id: '3',
		title: t('Sozlamalar'),
		menu: [
			{
				id: 'settings',
				title: t('Sozlamalar'),
				icon: <Settings size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/settings',
				permissions: [CombinedPermissions.READ_GENERAL_SETTING],
			},
			{
				id: 'ai-dashboard',
				title: t('AI Dashboard'),
				icon: <Bot size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/ai-dashboard',
				permissions: [CombinedPermissions.READ_GENERAL_SETTING],
			},
			{
				id: 'addresses',
				title: t('Manzillar'),
				icon: <MapIcon size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/address',
				permissions: [CombinedPermissions.READ_ADDRESS],
			},
			{
				id: 'permissions',
				title: t('Ruxsatlar'),
				icon: <KeySquare size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/permissions',
				permissions: [CombinedPermissions.READ_ROLE_AND_PERMISSION],
			},
			{
				id: 'plans',
				title: t("Ta'rif Rejalar"),
				icon: <PlaneIcon size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/plans',
				permissions: [CombinedPermissions.READ_PLAN],
			},
			{
				id: 'blog',
				title: t('Blog'),
				icon: <Newspaper size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/blog',
				permissions: [CombinedPermissions.READ_BLOG],
			},
			{
				id: 'documentation',
				title: t('Dokumentatsiya'),
				icon: <ListIcon size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/documentation',
				permissions: [CombinedPermissions.READ_DOCUMENTATION],
			},
		],
	},

	{
		id: '5',
		title: t('Profil'),
		description: t("Shaxsiy ma'lumotlaringizni o'zgartiring"),
		menu: [
			{
				id: 'profile',
				title: t('Profil'),
				icon: <UserCog size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/profile',
				permissions: [CombinedPermissions.READ_PROFILE],
			},
		],
	},
];
