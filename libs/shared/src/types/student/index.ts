import type { TTags } from '../tags';

// Common base types
type BaseStudentType = {
	first_name: string;
	last_name: string;
	phone_number: string;
	email?: string | null;
	photo?: string;
	gender?: number | null;
	birth_day?: string | null;
	branch_id: string;
	created_by_id: string;
	tagIds?: string[];
	parent?: Array<ParentData>;
};

type RelationType = {
	type: string;
	first_name: string;
	last_name: string;
	id: string;
	phone_number: string;
};

export type ParentData = Partial<RelationType> & {
	branch_id?: string;
};

export type StudentDynamicFieldValueType = {
	id?: string;
	field_id: string;
	string_value?: string | null;
	number_value?: number | null;
	boolean_value?: boolean | null;
	date_value?: string | null;
	options?: string[];
};

export type StudentType = BaseStudentType & {
	id: string;
	birth_day: string;
	parent: Partial<ParentData>;
	tags?: TTags[];
	status: string[];
	financial_status: string[];
	balance: number;
	coins: number;
	telegram_chat_id?: string;
	dynamic_values?: Array<StudentDynamicFieldValueType>;
};
