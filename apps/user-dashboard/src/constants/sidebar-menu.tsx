import {
	Airplay,
	BlocksIcon,
	CalendarCheck2Icon,
	ChartPie,
	ChartSpline,
	CogIcon,
	Coins,
	GraduationCap,
	HandCoins,
	KanbanSquare,
	LayoutDashboardIcon,
	Receipt,
	Store,
	User,
	UserCogIcon,
	Users,
	Users2,
} from 'lucide-react';

import { ChartIcon } from '@esm-front/shared-ui';
import { CombinedPermissions } from '@esm-front/shared/enum';
import type { SideRoute } from '@esm-front/shared/interface';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import type { TFunction } from 'i18next';

const getSidebarRoutes = (t: TFunction): SideRoute[] => {
	return [
		{
			id: '1',
			title: t('Menejment'),
			description: t("O'z faoliyatingizni mukammal boshqaring"),
			menu: [
				{
					id: 'dashboard',
					title: t('Boshqaruv paneli'),
					icon: <LayoutDashboardIcon size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/',
					permissions: [CombinedPermissions.READ_DASHBOARD],
				},
				{
					id: 'leads',
					title: t('Mijozlar boshqaruvi'),
					icon: <Users size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/leads',
					permissions: [CombinedPermissions.READ_LEAD_BOARD],
				},
				{
					id: 'kanban',
					title: t('Kanban doskasi'),
					icon: <KanbanSquare size={ACTIONS_ICON_SIZE * 1.1} />,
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
					icon: <GraduationCap size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/learning-hub',
					permissions: [CombinedPermissions.READ_COURSE],
				},
				{
					id: 'schedule',
					title: t('Dars jadvali'),
					icon: <CalendarCheck2Icon size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/schedule',
					permissions: [CombinedPermissions.READ_SCHEDULE],
				},
				{
					id: 'groups',
					title: t('Guruhlar'),
					icon: <Users size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/groups',
					permissions: [CombinedPermissions.READ_GROUP],
				},
				{
					id: 'students',
					title: t('Talabalar'),
					icon: <User size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/students',
					permissions: [CombinedPermissions.READ_STUDENT],
				},
				{
					id: 'staff',
					title: t('Xodimlar'),
					icon: <Users2 size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/staff',
					permissions: [CombinedPermissions.READ_STAFF],
				},
			],
		},

		{
			id: '3',
			title: t('Marketing'),
			description: t('Marketing boshqaruvi'),
			menu: [
				{
					id: 'market',
					title: t('Virtual bozor'),
					icon: <Store size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/market',
					permissions: [CombinedPermissions.READ_MARKET_PRODUCT],
				},
				{
					id: 'dynamic-page-form',
					icon: <Airplay size={ACTIONS_ICON_SIZE * 1.1} />,
					title: t('Dinamik shakllar'),
					path: '/dynamic-page-form',
					permissions: [CombinedPermissions.READ_DYNAMIC_FORM],
				},
			],
		},

		{
			id: '4',
			title: t('Moliya'),
			description: t('Moliyaviy boshqaruv'),
			menu: [
				{
					id: 'check-out',
					title: t('Kassa'),
					icon: <Coins size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/check-out',
					permissions: [CombinedPermissions.READ_CASH_DESK],
				},
				{
					id: 'salary',
					title: t('Ish haqi'),
					icon: <HandCoins size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/salary',
					permissions: [CombinedPermissions.READ_SALARY],
				},
			],
		},

		{
			id: '5',
			title: t('Hisobotlar'),
			description: t('Umumiy hisobotlarini kuzatib boring'),
			menu: [
				{
					id: 'leadboard-stats',
					title: t('Mijozlar statistikasi'),
					icon: (
						<ChartIcon
							width={ACTIONS_ICON_SIZE * 1.1}
							height={ACTIONS_ICON_SIZE * 1.1}
						/>
					),
					path: '/leadboard-stats',
					permissions: [CombinedPermissions.READ_LEADBOARD_REPORTS],
				},
				{
					id: 'student-reports',
					title: t('Talaba hisobotlari'),
					icon: <ChartSpline size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/reports',
					permissions: [CombinedPermissions.READ_STUDENT_REPORTS],
				},
				{
					id: 'finance-reports',
					title: t('Moliya hisobotlari'),
					icon: <ChartPie size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/finance-stats',
					permissions: [CombinedPermissions.READ_FINANCE_REPORTS],
				},
			],
		},

		{
			id: '6',
			title: t('Sozlamalar'),
			description: t('Sozlamalaringizni boshqaring'),
			menu: [
				{
					id: 'settings',
					title: t('Tashkilot sozlamalari'),
					icon: <CogIcon size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/settings',
					permissions: [CombinedPermissions.READ_GENERAL_SETTING],
				},
				{
					id: 'roles',
					title: t('Rollar va ruxsatlar'),
					icon: <Users size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/roles',
					permissions: [CombinedPermissions.READ_ROLE_AND_PERMISSION],
				},
				{
					id: 'integrations',
					title: t('Integratsiyalar'),
					icon: <BlocksIcon size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/integrations',
					permissions: [CombinedPermissions.READ_INTEGRATIONS],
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
					icon: <UserCogIcon size={ACTIONS_ICON_SIZE * 1.1} />,
					path: '/profile',
					permissions: [],
				},
			],
		},
	];
};

export default getSidebarRoutes;
