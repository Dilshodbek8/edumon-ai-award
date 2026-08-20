import type { DynamicFormTypeEnum } from '@esm-front/shared/enum';
import type { UploadedFileInfoProps } from '../file';

type FormStandardFieldType = Record<string, boolean>;

type FormField = {
	id: string;
	type: string;
	label: string;
	required: boolean;
	options?: string[];
};

export type FormContentSketchType = {
	dynamicFields: FormField[];
	standardFields: FormStandardFieldType;
};

export type FormResponse = {
	id: string;
	created_by_id: string;
	type: DynamicFormTypeEnum;
	branch_id: string;
	name: string;
	description: string;
	lead_section_id: string;
	created_at: string;
	published: boolean;
	banner_img?: UploadedFileInfoProps;
	lead_source_id: string;
	visits: number;
	form_submissions: FormSubmissionsType[];
	submissions: number;
	shareURL: string;
	content: FormContentSketchType | string;
};

export type FormSubmissionsType = {
	id: string;
	created_at: string;
	content: string;
	name_field_value: string;
	surname_field_value: string;
	phone_field_value: string;
	course_field_value: string[];
	comment?: string;
};

export type FormContentWithShareUrl = {
	content: string;
	id: string;
	banner_img: UploadedFileInfoProps | null;
	published: boolean;
};
