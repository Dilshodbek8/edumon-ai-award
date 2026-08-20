import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export const dynamicFieldFilterSchema = z.object({
	field_id: z.string().optional(),

	string_operator: z
		.enum(['contains', 'not_contains', 'equals', 'not_equals'])
		.optional(),
	string_value: z.string().optional(),

	number_operator: z
		.enum(['equals', 'not_equals', 'greater_than', 'less_than'])
		.optional(),
	number_value: z.number().optional(),
	number_value_upper: z.number().optional(),

	boolean_value: z.boolean().optional(),

	date_from: z
		.preprocess((val) => (val ? new Date(val as string) : undefined), z.date())
		.optional(),
	date_to: z
		.preprocess((val) => (val ? new Date(val as string) : undefined), z.date())
		.optional(),

	options: z.array(z.string()).optional(),
});

export type DynamicFieldFilterType = z.infer<typeof dynamicFieldFilterSchema>;

export const LeadFilterSchema = z.object({
	dynamic_field_filters: z.array(dynamicFieldFilterSchema).optional(),
});

export const leadsRefinerSchema = (t: TFunction) =>
	z.object({
		status: z.string().optional(),
		name: z.string().optional(),
		phone_number: z
			.string()
			.refine((data) => isValidPhoneNumber(data!), {
				message: t("Telefon raqam noto'g'ri"),
			})
			.optional(),
		lead_source_id: z.string().optional(),
		lead_section_id: z.string().optional(),
		course_id: z.string().optional(),
		from_date: z.date().nullish().optional(),
		to_date: z.date().nullish().optional(),
		branch_id: z.string().nullish(),
		manager_id: z.string().nullish().optional(),
		dynamic_field_filters: z.array(dynamicFieldFilterSchema).optional(),
	});

export type LeadFilterSchemaType = z.infer<
	ReturnType<typeof leadsRefinerSchema>
>;
