import type { AttendanceStatusEnum } from '@esm-front/shared/enum';
import type { SyllabusThemeType } from '../../syllabus';

export type StudentActivenessType = {
	id: string;
	created_at: string;
	score_for_activeness: number;
	score_for_homework: number;
	score_for_practice: number;
	student_id: string;
	updated_at: string;
	students_attendance_date_id: string;
	students_attendance_date: {
		theme_id: string;
		group: {
			name: string;
		};
	};
	attendance_type: AttendanceStatusEnum;
	theme: SyllabusThemeType;
};
