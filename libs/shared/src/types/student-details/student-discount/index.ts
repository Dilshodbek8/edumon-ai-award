import type { StudentType } from '../../student';

export type TStudentDiscountResult = {
	id: string;
	student_id: StudentType;
	description: string;
	from_date: string;
	group_id?: string;
	to_date: string;
	real_price: number;
	discount_price: number;
	created_by: string;
	created_at: string;
	updated_at: string;
	student: StudentType;
};
