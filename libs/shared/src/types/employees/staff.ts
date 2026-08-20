import type { VirtualRoleType } from '../role';
import type {
	WorkerEntitySalaryCalculationType,
	WorkerEntityHourlyCalculationMethod,
} from '../../generated/query-hooks-esm';

interface StaffType {
	id: string;
	first_name: string;
	last_name: string;
	phone_number: string;
	email: string;
	photo?: string | null;
	gender?: number;
	birth_day?: string;
	user_working_organizations?: StaffWorkingOrganization[];
	permissions?: Array<{ id: string; [key: string]: unknown }>;
	user_id: string;
	is_active: boolean;
	virtual_role_id: string;
}

interface StaffSalaryType {
	salary_calculation_type?: WorkerEntitySalaryCalculationType;
	hourly_calculation_method?: WorkerEntityHourlyCalculationMethod;
}

interface StaffWorkingOrganization extends StaffSalaryType {
	branch_id: string;
	virtual_role_id: string;
	fixed_salary: number | null | undefined;
	salary_percentage: number | null | undefined;
	salary_for_each_student_monthly: number | null | undefined;
	hourly_rate?: number | null | undefined;
	/** Stavka coefficient (1 = full). Scales only the expected norm, never pay. */
	employment_rate?: number | string | null;
	virtual_role?: VirtualRoleType;
	status: string;
	email: string | null;
}

export type { StaffSalaryType, StaffType, StaffWorkingOrganization };
