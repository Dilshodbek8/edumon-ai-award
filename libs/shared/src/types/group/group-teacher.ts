import type { CourseTypeEnum } from '@esm-front/shared/enum';
import type { GroupPaymentType } from '../group-payment-type';

export type GroupTeacher = {
	id: string;
	name: string;
	room_id: string;
	fixed_salary: number;
	group_id: string;
	isActive: boolean;
	course_id: string;
	created_at: string;
	updated_at: string;
	assistants_ids: Array<string>;
	created_by: string;
	class_days: string;
	started_at: string;
	teacher_id: string;
	course_cost: number;
	completed_at: string;
	payment_type_id: number;
	// Legacy salary fields (deprecated, kept for backward compatibility)
	is_fixed_salary: boolean;
	salary_percentage: number;
	salary_for_each_student_monthly: number;
	is_fixed_for_each_student_monthly: boolean;
	is_percentage_from_student_payment: boolean;
	// New salary calculation fields
	salary_calculation_type?:
		| 'FIXED_SALARY'
		| 'PERCENTAGE_FROM_STUDENT'
		| 'FIXED_PER_STUDENT_MONTHLY'
		| 'HOURLY_RATE';
	hourly_rate?: number;
	hourly_calculation_method?: 'BY_TEACHING_HOURS' | 'BY_ATTENDANCE_HOURS';
	syllabus_id: string;
	status: string;
	is_salary_group_based: false;
	last_payment_date: string;
	next_payment_date: string;
	branch_id: string;
	payment_type: GroupPaymentType;
	group_type: CourseTypeEnum;
};
