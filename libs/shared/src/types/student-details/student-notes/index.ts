type StudentNotesCreatedByInfo = {
	id: string;
	first_name: string;
	last_name: string;
	phone_number: string;
	email: string;
};

export type StudentNotesType = {
	id: string;
	created_by: StudentNotesCreatedByInfo;
	created_at: string;
	updated_at: string;
	description: string;
	student_id: string;
};
