import type { AttendanceStatusEnum } from '@esm-front/shared/enum';

type AttendanceDataStudentDetails = {
	balance: number;
	birth_day: string;
	email: string;
	first_name: string;
	gender: number;
	id: string;
	last_name: string;
	phone_number: string;
	photo: string | null;
};

export type AttendanceStudentType = {
	id: string;
	student_id: string;
	group_id: string;
	started_date: string;
	created_by: string;
	updated_by: string;
	status_in_group: string;
	financial_status_in_group: string;
	created_at: string;
	updated_at: string;
	student: AttendanceDataStudentDetails;
};

export type StudentAttendance = {
	attendance_type: AttendanceStatusEnum;
	id: string;
	student_id: string;
	score_for_homework: number;
	score_for_practice: number;
	score_for_activeness: number;
};

export type FormattedAttendanceDate = {
	id: string;
	theme_id: string;
	date: string;
	formatted_date: string;
	group_id: string;
	created_at: string;
	updated_at: string;
	status?: string;
	description?: string;
};

export type AttendanceData = {
	studentsAttendances: {
		[key: string]: StudentAttendance | AttendanceStudentType;
		student: AttendanceStudentType;
	}[];
	formattedAttendanceDates: {
		[key: string]: FormattedAttendanceDate;
	};
	futureDates: string[];
};
