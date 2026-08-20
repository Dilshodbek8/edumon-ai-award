import type { StudentType } from '../../student';

export type StudentNotifications = {
	student_id: string;
	branch_id: string;
	group_id?: string;
	description: string;
	created_by?: {
		first_name: string;
		last_name: string;
	};
	created_at: string;
	id: string;
	updated_at: string;
	seen: boolean;
	seen_at?: string;
	student: StudentType;
};
