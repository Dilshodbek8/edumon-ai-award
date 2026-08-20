import type { ReactNode } from 'react';
import type { CombinedPermissionKey, UserAccessLevelEnum } from '../../enum';
import type { TBranch } from '../branches';
import type { UploadedFileInfoProps } from '../file';

type UserOrganizationSubscription = {
	status: string;
	id: string;
};

export type UserDataProps = {
	id: string;
	first_name: string;
	last_name: string;
	phone_number: string;
	is_active: boolean;
	role_id: number;
	virtual_role_id: string;
	password_hash: string;
	password_attempt: string;
	created_by_id: string;
	created_at: string;
	updated_at: string;
	photo: UploadedFileInfoProps | null;
	worker_id: string;
	user_branches?: TBranch[];
	user_permissions: Permission[];
	active_org_id: string;
	active_branch_id: string;
	user_organizations: [];
	today: string;
	isBusinessOwner: boolean;
	education_centers: [];
	user_role: TUserRole;
	branches: UserTBranch[];
	student_id: string;
	telegram_chat_id?: string;
	// True when the worker still has the initial phone-as-password.
	// Surfaced from the USER branch of /auth/info. Optimistically flipped
	// to false on a successful change-password.
	is_default_password?: boolean;
};

type TUserUserBranchOrganizationInfo = {
	name: string;
	subscription: Array<UserOrganizationSubscription>;
};

export type UserTBranch = {
	name: string;
	id: string;
	org_id: string;
	organization: TUserUserBranchOrganizationInfo;
};

export type TUserRole = {
	id: number;
	name: string;
	description: string;
	type: UserAccessLevelEnum;
	created_at: string;
	updated_at: string;
	permissions: Permission[];
};

export type Permission = CombinedPermissionKey;

export type AppRoutesProps = {
	path: string;
	element: ReactNode;
	permissions: Permission[];
	children?: AppRoutesProps[];
};
