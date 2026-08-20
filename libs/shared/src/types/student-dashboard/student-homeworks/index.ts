import type { StudentType } from '../../student';
import type { SyllabusThemeType } from '../../syllabus';
import type { SyllabusThemeHomework } from '../../syllabus-theme';
import type { TestInstance } from '../../tests';

export type StudentGroupThemes = {
	id: string;
	theme_id: string;
	group_id: string;
	created_at: string;
	theme: SyllabusThemeType;
	formatted_date: string;
	updated_at: string;
};

export type StudentGroupAssignmentType = {
	has_deadline: boolean;
	deadline: string;
	id: string;
	homework_id: string;
	student_id: string;
	started_at: string;
	student_attendance_date_id: string;
	score: number;
	has_submitted: boolean;
	created_at: string;
	finishes_at: string;
	feedback: string;
	updated_at: string;
	test_duration: number;
	test_count: number;
	homework: SyllabusThemeHomework;
	test: TestInstance;
};

export type StudentGroupThemesHomeworkType = {
	homeworks: Array<StudentGroupAssignmentType>;
	student: StudentType;
};
