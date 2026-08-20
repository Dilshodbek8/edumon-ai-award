import type { StudentType } from '../student';

export type GroupStudent = {
	created_at: Date;
	created_by: string;
	financial_status_in_group: string;
	group_id: string;
	id: string;
	started_date: Date;
	status_in_group: string;
	student_id: string;
	updated_at: Date;
	updated_by: string;
	balance: number;
	coins: number;
	student: StudentType;
	freezed_info: {
		created_by: string;
		description: string;
		freezed_date: string;
		group_id: string;
		id: string;
		status: string;
		student_id: string;
		unfreezed_date: string;
		updated_by: string;
	};
};
