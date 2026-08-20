import type {
	FinancialStatusEnum,
	GroupOfStudentEnum,
} from '@esm-front/shared/enum';
import type { StudentStatusInGroup } from '@esm-front/shared';
import type { TCourse } from '../../course';
import type { StaffType } from '../../employees/staff';
import type { RoomType } from '../../room';
import type { StudentClassDaysType } from '../../student-dashboard';

export type StudentOfGroup = {
	id: string;
	name: string;
	status: GroupOfStudentEnum;
	group_type?: 'ONLINE' | 'OFFLINE';
	branch_id: string;
	last_payment_date: null | string;
	next_payment_date: null | string;
	teacher_id: string;
	assistants_ids: [];
	course_id: string;
	room_id: string;
	started_at: string;
	completed_at: string;
	payment_type_id: number;
	course_cost: number;
	is_salary_group_based: boolean;
	is_fixed_salary: boolean;
	fixed_salary: null;
	is_percentage_from_student_payment: null;
	salary_percentage: null;
	is_fixed_for_each_student_monthly: null;
	salary_for_each_student_monthly: null;
	created_at: string;
	updated_at: string;
	room: RoomType;
	teacher: StaffType;
	course?: TCourse;
	class_days?: Array<StudentClassDaysType>;
	student_info: {
		balance: number;
		financial_status_in_group: FinancialStatusEnum;
		status_in_group: StudentStatusInGroup;
	};
};
