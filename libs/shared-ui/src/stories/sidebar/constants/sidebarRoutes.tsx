import type { SideRoute } from '@esm-front/shared/interface';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import {
	Building2,
	Package2,
	PackageCheckIcon,
	Settings,
	UserCog,
	UserPenIcon,
	Users,
} from 'lucide-react';
import { nanoid } from 'nanoid';

export const getSidebarRoutes = (): SideRoute[] => [
	{
		id: '1',
		title: 'Main',
		menu: [
			{
				id: 'organization',
				title: 'Organizations',
				icon: <Building2 size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/organizations',
			},
			{
				id: 'users',
				title: 'Users',
				icon: <Users size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/users',
				children: [
					{
						id: 'user-management',
						title: 'User Management',
						icon: <UserCog size={ACTIONS_ICON_SIZE * 1.2} />,
						path: '/users/management',
					},
					{
						id: 'user-roles',
						title: 'User Roles',
						icon: <Settings size={ACTIONS_ICON_SIZE * 1.2} />,
						path: '/users/roles',
					},
				],
			},
			{
				id: 'settings',
				title: 'Settings',
				icon: <Settings size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/settings',
			},
		],
	},

	{
		id: '2',
		title: 'Reports',
		menu: [
			{
				id: 'reports',
				title: 'Reports',
				icon: <Settings size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/reports',
			},
		],
	},

	{
		id: '3',
		title: 'Marketing',
		menu: [
			{
				id: 'marketing',
				title: 'Marketing',
				icon: <Package2 size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/marketing',
			},
			{
				id: 'campaigns',
				title: 'Campaigns',
				icon: <PackageCheckIcon size={ACTIONS_ICON_SIZE * 1.2} />,
				path: '/campaigns',
			},
		],
	},
];

export const withAllowedPermissions = (): Array<SideRoute> => {
	return [
		{
			id: nanoid(),
			menu: [
				{
					id: 'branches',
					title: 'Branches',
					icon: <Building2 size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/organizations',
					permissions: ['READ_BRANCH'],
				},
			],
			title: 'General',
		},
		{
			id: nanoid(),
			menu: [
				{
					id: 'roles',
					title: 'Roles',
					icon: <UserPenIcon size={ACTIONS_ICON_SIZE * 1.2} />,
					path: '/organizations',
					permissions: ['READ_PROFILE'],
				},
			],
			title: 'Permissions',
		},
	];
};
