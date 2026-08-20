import type { ZodMethodType } from './zod-mapping';

export type ValidationRule = {
	method: 'min' | 'max' | 'email' | 'regex';
	params: any[];
};

export type FormFieldOption = {
	value: string;
	label: string;
};

export type FormFieldValidation = {
	type: ZodMethodType;
	rules: ValidationRule[];
	refine?: {
		condition: (value: unknown) => boolean;
		message: string;
	};
};

export type FormFieldType =
	| 'text'
	| 'textarea'
	| 'email'
	| 'password'
	| 'number'
	| 'date'
	| 'select'
	| 'checkbox'
	| 'radio'
	| 'phoneInput'
	| 'otp'
	| 'providers-select-count';

export type FormFieldInputType =
	| 'select'
	| 'input'
	| 'textarea'
	| 'radio'
	| 'checkbox'
	| 'text'
	| 'providers-select-count-input';

export type FormField = {
	name: string;
	type: FormFieldType;
	inputType: FormFieldInputType;
	validation: FormFieldValidation;
	label?: string;
	placeholder?: string;
	options?: FormFieldOption[];
	description?: string;
	id: string;
	noValuesMessage?: string;
};

export type FormConfig = {
	fields: FormField[];
	id: string;
	defaultValues?: { [key: string]: any };
	title?: string;
	description?: string;
};
