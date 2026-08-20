export type TeacherCreateReplacementBase = {
	group_id: string;
	original_teacher_id: string;
	substitute_teacher_id: string;
	is_salary_transferred?: boolean;
	from_date: string;
	to_date: string;
	description?: string;
	created_by: string;
};

export type TTeacherReplacement = TeacherCreateReplacementBase & {
	id: string;
	created_at: string;
	updated_at: string;
	original_teacher: {
		id: string;
		last_name: string;
		first_name: string;
	};
	substitute_teacher: {
		id: string;
		last_name: string;
		first_name: string;
	};
	created_by_user: {
		id: string;
		last_name: string;
		first_name: string;
	};
};
