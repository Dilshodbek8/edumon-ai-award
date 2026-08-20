import {
	Airplay,
	ArrowLeftRightIcon,
	BlocksIcon,
	CalendarCheck2Icon,
	ChartNoAxesColumnDecreasing,
	ChartNoAxesCombined,
	CogIcon,
	Coins,
	DoorOpenIcon,
	FilePieChart,
	ForwardIcon,
	GraduationCap,
	HandCoins,
	KanbanSquare,
	LayoutDashboardIcon,
	Receipt,
	Store,
	TagIcon,
	User,
	UserCogIcon,
	Users,
	Users2,
} from 'lucide-react';

import { CombinedPermissions } from '@esm-front/shared/enum';
import type { SideRoute } from '@esm-front/shared/interface';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import type { TFunction } from 'i18next';

// Menus with `permissions: []` are visible only to business owners. Extend the
// backend PermissionType enum (via Prisma schema) and re-run Orval to light
// up those nodes for regular virtual roles.
const getPageNavigationRoutes = (t: TFunction): SideRoute[] => {
	return [
		{
			id: '1',
			title: t('Menejment'),
			description: t("O'z faoliyatingizni mukammal boshqaring"),
			menu: [
				{
					id: 'dashboard',
					title: t('Boshqaruv paneli'),
					icon: <LayoutDashboardIcon size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/',
					permissions: [CombinedPermissions.READ_DASHBOARD],
				},
				{
					id: 'leads',
					title: t('Mijozlar boshqaruvi'),
					icon: <Users size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/leads',
					permissions: [CombinedPermissions.READ_LEAD_BOARD],
				},
				{
					id: 'kanban',
					title: t('Kanban doskasi'),
					icon: <KanbanSquare size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/kanban',
					permissions: [CombinedPermissions.READ_KANBAN_BOARD],
				},
			],
		},
		{
			id: '2',
			title: t("O'quv jarayonlarini  boshqaruvi"),
			description: t("O'quv jarayonlarini tartibga soling va takomillashtiring"),
			menu: [
				{
					id: '/learning-hub',
					title: t('Kurslar'),
					icon: <GraduationCap size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/learning-hub',
					permissions: [CombinedPermissions.READ_COURSE],
				},
				{
					id: 'schedule',
					title: t('Dars jadvali'),
					icon: <CalendarCheck2Icon size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/schedule',
					permissions: [CombinedPermissions.READ_SCHEDULE],
				},
				{
					id: 'groups',
					title: t('Guruhlar'),
					icon: <Users size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/groups',
					permissions: [CombinedPermissions.READ_GROUP],
				},
				{
					id: 'students',
					title: t('Talabalar'),
					icon: <User size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/students',
					permissions: [CombinedPermissions.READ_STUDENT],
				},
				{
					id: 'staff',
					title: t('Xodimlar'),
					icon: <Users2 size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/staff',
					permissions: [CombinedPermissions.READ_STAFF],
				},
			],
		},

		{
			id: '3',
			title: t('Sozlamalar'),
			description: t('Sozlamalaringizni boshqaring'),
			menu: [
				{
					id: 'settings',
					title: t('Tashkilot sozlamalari'),
					icon: <CogIcon size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/settings',
					permissions: [CombinedPermissions.READ_GENERAL_SETTING],
					children: [
						{
							id: 'rooms',
							title: t('Xonalar'),
							icon: <DoorOpenIcon size={ACTIONS_ICON_SIZE * 1.2} />,
							path: '/settings?current=rooms',
							permissions: [CombinedPermissions.READ_ROOM],
						},
						{
							id: 'lead-source',
							title: t('Mijoz manbalari'),
							icon: <ForwardIcon size={ACTIONS_ICON_SIZE * 1.2} />,
							path: '/settings?current=lead-source',
							permissions: [CombinedPermissions.READ_LEAD_SOURCE],
						},
						{
							id: 'transaction-types',
							title: t('Tranzaksiya turlari'),
							icon: <ArrowLeftRightIcon size={ACTIONS_ICON_SIZE * 1.2} />,
							path: '/settings?current=transaction-types',
							permissions: [CombinedPermissions.READ_TRANSACTION],
						},
						{
							id: 'weekend',
							title: t('Dam olish kunlari'),
							icon: <Airplay size={ACTIONS_ICON_SIZE * 1.2} />,
							path: '/settings?current=weekend',
							permissions: [CombinedPermissions.READ_HOLIDAY],
						},
						{
							id: 'tags',
							title: t('Taglar'),
							icon: <TagIcon size={ACTIONS_ICON_SIZE * 1.2} />,
							path: '/settings?current=tags',
							permissions: [CombinedPermissions.READ_TAGS],
						},
					],
				},
				{
					id: 'roles',
					title: t('Rollar va ruxsatlar'),
					icon: <Users size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/roles',
					permissions: [CombinedPermissions.READ_ROLE_AND_PERMISSION],
				},
				{
					id: 'integrations',
					title: t('Integratsiyalar'),
					icon: <BlocksIcon size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/integrations',
					permissions: [CombinedPermissions.READ_INTEGRATIONS],
				},
			],
		},
		{
			id: '4',
			title: t('Marketing'),
			description: t('Marketing boshqaruvi'),
			menu: [
				{
					id: 'market',
					title: t('Virtual bozor'),
					icon: <Store size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/market',
					permissions: [CombinedPermissions.READ_MARKET_PRODUCT],
				},
				{
					id: 'dynamic-page-form',
					icon: <Airplay size={ACTIONS_ICON_SIZE * 1.2} />,
					title: t('Dinamik shakllar'),
					path: '/dynamic-page-form',
					permissions: [CombinedPermissions.READ_DYNAMIC_FORM],
				},
			],
		},

		{
			id: '5',
			title: t('Moliya'),
			description: t('Moliyaviy boshqaruv'),
			menu: [
				{
					id: 'check-out',
					title: t('Kassa'),
					icon: <Coins size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/check-out',
					permissions: [CombinedPermissions.READ_CASH_DESK],
				},
				{
					id: 'salary',
					title: t('Ish haqi'),
					icon: <HandCoins size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/salary',
					permissions: [CombinedPermissions.READ_SALARY],
				},
			],
		},
		{
			id: '6',
			title: t('Hisobotlar'),
			description: t('Hisobotlar va statistika'),
			menu: [
				{
					id: 'leadboard-stats',
					title: t('Mijozlar statistikasi'),
					icon: <ChartNoAxesColumnDecreasing size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/leadboard-stats',
					permissions: [CombinedPermissions.READ_LEADBOARD_REPORTS],
				},
				{
					id: 'student-reports',
					title: t('Talaba hisobotlari'),
					icon: <ChartNoAxesCombined size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/student-reports',
					permissions: [CombinedPermissions.READ_STUDENT_REPORTS],
				},
				{
					id: 'finance-stats',
					title: t('Moliya hisobotlari'),
					permissions: [CombinedPermissions.READ_FINANCE_REPORTS],
					icon: <FilePieChart size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/finance-stats',
				},
			],
		},
		{
			id: '7',
			title: t('Profil'),
			description: t("Shaxsiy ma'lumotlaringizni o'zgartiring"),
			menu: [
				{
					id: 'profile',
					title: t('Foydalanuvchi profili'),
					icon: <UserCogIcon size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/profile',
					permissions: [],
				},
			],
		},
	];
};

export default getPageNavigationRoutes;
