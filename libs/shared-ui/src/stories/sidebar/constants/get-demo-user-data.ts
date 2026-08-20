import { UserAccessLevelEnum } from '@esm-front/shared/enum';
import type { Permission, UserDataProps } from '@esm-front/shared/types';
import { nanoid } from 'nanoid';

export function getDemoUserData(): {
	baseUser: UserDataProps;
	userDataWithAllPermissions: UserDataProps;
} {
	const user: UserDataProps = {
		id: nanoid(),
		phone_number: '+998903725678',
		first_name: 'Techcoder',
		last_name: 'Techcoder',
		photo: null,
		active_branch_id: nanoid(),
		active_org_id: nanoid(),
		created_at: '2024-10-14T21:09:56.465Z',
		updated_at: '2025-02-08T21:43:50.638Z',
		isBusinessOwner: true,
		worker_id: nanoid(),
		user_permissions: [],
		branches: [
			{
				name: 'Urganch Davlat Universiteti',
				id: nanoid(),
				org_id: nanoid(),
				organization: {
					name: 'Urganch Davlat Universiteti',
					subscription: [],
				},
			},
			{
				name:
					'Fargʻona Davlat Universiteti – Fargʻona vodiysidagi yirik universitet​',
				id: nanoid(),
				org_id: nanoid(),
				organization: {
					name:
						'Fargʻona Davlat Universiteti – Fargʻona vodiysidagi yirik universitet',
					subscription: [],
				},
			},
			{
				name:
					'Buxoro Davlat Universiteti – Markaziy Osiyo tarixiy madaniyati va tilshunosligiga e’tibor qaratad',
				id: nanoid(),
				org_id: nanoid(),
				organization: {
					name:
						'Buxoro Davlat Universiteti – Markaziy Osiyo tarixiy madaniyati va tilshunosligiga e’tibor qaratad',
					subscription: [],
				},
			},
		],
		today: '2025-02-12T19:59:15.248Z',
		is_active: false,
		role_id: 0,
		virtual_role_id: nanoid(),
		password_hash: nanoid(),
		password_attempt: nanoid(),
		created_by_id: nanoid(),
		user_branches: [],
		user_organizations: [],
		education_centers: [],
		user_role: {
			id: 111,
			name: 'Virtual user',
			description: 'Virtual user',
			type: UserAccessLevelEnum.VIRTUAL_USER,
			created_at: '2025-02-12T19:59:15.248Z',
			updated_at: '2025-02-12T19:59:15.248Z',
			permissions: [],
		},
		student_id: nanoid(),
	};

	const userDataWithAllPermissions = {
		...user,
		user_permissions: getDemoUserPermissions(),
	};

	return { baseUser: user, userDataWithAllPermissions };
}

function getDemoUserPermissions(): Permission[] {
	return ['READ_PROFILE', 'CREATE_PROFILE', 'UPDATE_PROFILE', 'DELETE_PROFILE'];
}
