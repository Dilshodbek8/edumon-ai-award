import type {
	FinancialStatusEnum,
	GroupOfStudentEnum,
} from '@esm-front/shared/enum';
import type { TBranch } from '../branches';
import type { RoleData } from '../role';
import type { ParentData } from '../student';
import type { WorkingOrgType } from '../working-org';

export type UserRolesType = {
	id: string;
	password_hash: string;
	role_id: number;
	role: RoleData;
	user_id: string;
};

type TelegramMessageTelegramChatId = { [key: string]: unknown };

export interface EduCenterType {
	id: string;
	user_id: string;
	first_name: string;
	last_name: string;
	is_active: boolean;
	email: string;
	photo: string;
	gender: number;
	birth_day: string;
	branch_id: string;
	telegram_chat_id: TelegramMessageTelegramChatId;
	created_at: string;
	updated_at: string;
	status: Array<GroupOfStudentEnum>;
	financial_status: FinancialStatusEnum;
	balance: number;
	coins: number;
	branch: TBranch;
}

export type AdminUsersType = {
	id: string;
	active_branch_id: string;
	active_org_id: string;
	email: string;
	created_at: string;
	first_name: string;
	isBusinessOwner: boolean;
	last_name: string;
	parents: ParentData[];
	phone_number: string;
	photo: string;
	student_education_centers: EduCenterType[];
	updated_at: string;
	user_roles: UserRolesType[];
	user_working_organizations: WorkingOrgType[];
	virtual_role_id?: string | null;
	virtual_role?: { id: string; name: string } | null;
};
