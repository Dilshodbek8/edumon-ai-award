import type { UserDataProps } from '../../user-data';

export type TStudentCoin = {
	id: string;
	branch_id: string;
	student_id: string;
	description: string;
	coin: number;
	created_by: UserDataProps;
	group_id: string;
	created_at: string;
	student_attendance_id: string | null;
	operation: string;
	student_attendance_coins?: {
		score_for_activeness: number;
		score_for_homework: number;
		score_for_practice: number;
	};
};
