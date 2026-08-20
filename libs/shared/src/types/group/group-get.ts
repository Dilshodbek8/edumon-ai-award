import type { GroupPaymentType } from '../group-payment-type';
import type { RoomType } from '../room';
import type { TTags } from '../tags';
import type { GroupData } from './group';

export type ResultSingleGroupData = GroupData & {
	last_payment_date: string;
	next_payment_date: string;
	assistants_ids: string[];
	is_salary_group_based: boolean;
	// Legacy salary fields (deprecated, kept for backward compatibility)
	is_fixed_salary: boolean;
	fixed_salary: number;
	is_percentage_from_student_payment: boolean;
	salary_percentage: number;
	is_fixed_for_each_student_monthly: boolean;
	salary_for_each_student_monthly: number;
	// New salary fields
	custom_salary_calculation_type?: string | null;
	hourly_rate?: number | null;
	custom_hourly_calculation_method?: string | null;
	created_at: string;
	updated_at: string;
	room: RoomType;
	is_custom_salary: boolean;
	payment_type: GroupPaymentType;
	tags: Array<TTags>;
};
