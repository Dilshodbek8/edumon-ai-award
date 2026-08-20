import type {
	TGeneralSalary,
	TGeneralSalaryCondition,
} from '../general-salary-type';
import type { GroupPaymentType } from '../group-payment-type';
import type { RoomType } from '../room';

interface BaseGroupHistory {
	id: string;
	name: string;
	group_type: 'ONLINE' | 'OFFLINE';
	room_id: string;
	group_id: string;
	isActive: boolean;
	branch_id: string;
	created_at: string;
	assistants_ids: string[];
	class_days: string;
	started_at: string;
	teacher_id: string;
	course_cost: number;
	completed_at: string;
	payment_type_id: number;
	status: string;
	last_payment_date: string;
	next_payment_date: string;
	syllabus_id: string;
	syllabus_name: string;
	teacher_full_name: string;
	course_id: string;
	custom_salary_calculation_type?: string | null;
	custom_hourly_calculation_method?: string | null;
	hourly_rate?: number | null;
}

interface RelationshipFields {
	room: RoomType;
	payment_type: GroupPaymentType;
	created_by: {
		id: string;
		last_name: string;
		first_name: string;
	};
}

export type GroupHistory = BaseGroupHistory &
	RelationshipFields &
	TGeneralSalary &
	TGeneralSalaryCondition;
