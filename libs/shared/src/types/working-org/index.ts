import type {
	TGeneralSalary,
	TGeneralSalaryCondition,
} from '../general-salary-type';
import type { VirtualRoleType } from '../role';

export type WorkingOrgType = TGeneralSalaryCondition &
	TGeneralSalary & {
		id: string;
		status: string;
		user_id: string;
		first_name: string;
		last_name: string;
		email: string | null;
		is_active: boolean;
		photo: string | null;
		gender: number | null;
		birth_day: string | null;
		branch_id: string;
		virtual_role_id: string;
		virtual_role: VirtualRoleType;
	};
