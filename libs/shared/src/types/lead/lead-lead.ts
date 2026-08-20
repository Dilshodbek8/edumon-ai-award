import type { LeadStatusEnum } from '@esm-front/shared/enum';

type ILeadRelations = {
	id: string;
	name: string;
	surname: string;
	phone_number: string;
	type: 'MOTHER' | 'FATHER' | 'OTHER';
	leads_id: string;
};

type IDynamicValues = {
	string_value: string;
	number_value: number;
	date_value: string;
	options: string[];
	boolean_value: boolean;
	field_id: string;
};

export type EntType = {
	birth_day: string;
	status: LeadStatusEnum;
	conversion_status?: 'ACTIVE' | 'CONVERTED' | 'DROPPED' | 'ARCHIVED';
	converted_at?: string | null;
	telegram_username: string;
	email: string;
	content: string;
	course_id: string;
	created_at: string;
	deleted_at: string;
	deleted_by: {
		first_name: string;
		last_name: string;
	};
	gender: number;
	id: string;
	lead_section: string;
	lead_section_id: string;
	lead_source_id: string;
	manager_id: string;
	name: string;
	order: number;
	phone_number: string;
	surname: string;
	updated_at: string;
	lead_comments: [];
	lead_history: [];
	dynamic_values: Array<IDynamicValues>;
	relations: ILeadRelations[];
};
