import { StudentFinancialStatus, StudentStatus } from '@esm-front/shared';
import { checkEmailIsValid } from '@esm-front/shared/utils';
import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';

import { z } from 'zod';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../../components/dynamic-definition-fields/dynamic-defination-field-form';

export default function createStudentFormSchema(
	t: TFunction,
	dynamicFieldDefinitions: Array<DynamicFieldDefinitionControllerFindOneDtoType> = [],
) {
	return z.object({
		first_name: z
			.string({ required_error: t('Majburiy maydon') })
			.min(3, {
				message: t('Tabala ismi minimal 3ta belgi'),
			})
			.refine(
				(value) => {
					const startsWithNumber = /^\d/.test(value);
					const isOnlyNumber = /^\d+$/.test(value);

					return !(startsWithNumber && isOnlyNumber);
				},
				{
					message: t('Raqam bilan emas'),
				},
			),
		last_name: z
			.string({ required_error: t('Majburiy maydon') })
			.min(3, {
				message: t('Talaba familyasi minimal 3ta belgi'),
			})
			.refine(
				(value) => {
					const startsWithNumber = /^\d/.test(value);
					const isOnlyNumber = /^\d+$/.test(value);
					return !(startsWithNumber && isOnlyNumber);
				},
				{
					message: t('Raqam bilan emas'),
				},
			),
		phone_number: z
			.string({ required_error: t('Majburiy maydon') })
			.refine((data) => isValidPhoneNumber(data), {
				message: t('Talaba telefon raqami notoʻgʻri'),
			}),
		email: z.optional(
			z.string().refine(checkEmailIsValid, { message: t("Email noto'g'ri") }),
		),
		tagIds: z.array(z.string()).optional(),
		birth_day: z
			.date({ required_error: t("Tug'ilgan sanani tanlang") })
			.optional()
			.nullable(),
		address: z
			.object({
				country_id: z.string({ required_error: t('Mamlakat majburiy') }).optional(),
				city_id: z.string({ required_error: t('Shahar majburiy') }).optional(),
				district_id: z.string({ required_error: t('Tuman majburiy') }).optional(),
				street: z
					.number({ required_error: t("Ko'cha raqami majburiy") })
					.optional(),
				house_number: z
					.number({ required_error: t('Uy raqami majburiy') })
					.optional(),
				longitude: z.string().optional(),
				latitude: z.string().optional(),
			})
			.optional(),
		parent: z.array(relationType(t)),
		gender: z.number().nullable().optional(),
		student_photo: z.string().optional(),
		file: z.custom<File>((value) => value instanceof File).optional(),
		/**
		 * Fix: create-student unnessary types
		 * @description These types are not used as fields, but I am writing them because they exist in the create dto type.
		 */
		financial_status: z.nativeEnum(StudentFinancialStatus).optional(),
		password: z.string().optional(),
		status: z.nativeEnum(StudentStatus).optional(),
		coins: z.number().optional(),
		is_active: z.boolean().optional(),
		user_id: z.string().optional(),
		dynamic_values: z
			.array(
				z.object({
					string_value: z.string().optional().nullable(),
					number_value: z.number().optional().nullable(),
					date_value: z.date().optional().nullable(),
					options: z.array(z.string()).optional().nullable(),
					boolean_value: z.boolean().optional().nullable(),
					field_id: z.string().optional().nullable(),
				}),
			)
			.optional()
			.refine(
				(dynamicValues) => {
					if (!dynamicValues) return true;
					return dynamicValues.every((value, index) => {
						const fieldDef = dynamicFieldDefinitions[index];
						if (!fieldDef?.required) return true;
						return (
							!!value.string_value?.trim() ||
							(value.number_value !== null && value.number_value !== undefined) ||
							(value.date_value !== null && value.date_value !== undefined) ||
							(value.options && value.options.length > 0) ||
							(value.boolean_value !== null && value.boolean_value !== undefined)
						);
					});
				},
				{
					message: t("Majburiy maydonlarni to'ldirish kerak"),
				},
			),
	});
}

function relationType(t: TFunction) {
	return z
		.object({
			type: z.string().optional(), // Type is optional by default
			phone_number: z
				.string()
				.optional()
				.refine(
					(data) => {
						if (data) {
							return isValidPhoneNumber(data);
						}
						return true;
					},
					{ message: t("Telefon raqam noto'g'ri") },
				),
			first_name: z
				.string()
				.min(1, { message: t('Ismni kiritish majburiy') })
				.refine(
					(value) => {
						if (value) {
							const startsWithNumber = /^\d/.test(value);
							const isOnlyNumber = /^\d+$/.test(value);
							return !(startsWithNumber && isOnlyNumber);
						}
						return true;
					},
					{
						message: t('Raqam bilan emas'),
					},
				)
				.optional(),
			last_name: z
				.string()
				.min(1, { message: t('Familiyani kiritish majburiy') })
				.refine(
					(value) => {
						if (value) {
							const startsWithNumber = /^\d/.test(value);
							const isOnlyNumber = /^\d+$/.test(value);
							return !(startsWithNumber && isOnlyNumber);
						}
						return true;
					},
					{
						message: t('Raqam bilan emas'),
					},
				)
				.optional(), // Mark as optional after applying min
			branch_id: z.string().optional(), // Branch ID is optional
			email: z
				.string()
				.optional()
				.nullable()
				.refine((email) => checkEmailIsValid(email!), {
					message: t("Email noto'g'ri"),
				}),
		})
		.superRefine((data, ctx) => {
			// Enforce all fields if `type` is provided
			if (data?.type) {
				if (!data.phone_number || !data.first_name || !data.last_name) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t("Barcha maydonlar to'ldirilishi kerak"),
					});
				}
			} else if (data?.phone_number || data?.first_name || data?.last_name) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t("Barcha maydonlar to'ldirilishi kerak"),
				});
			}
		});
}

export type CreateStudentFormSchemaType = z.infer<
	ReturnType<typeof createStudentFormSchema>
>;
