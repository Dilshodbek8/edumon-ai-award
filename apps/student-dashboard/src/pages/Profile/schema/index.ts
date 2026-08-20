import type { StudentStoreType } from '@esm-front/shared/types';
import { checkEmailIsValid } from '@esm-front/shared/utils';
import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

// Update Profile info schema
export function profileSchema(t: TFunction) {
	return z.object({
		first_name: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, {
				message: t('Kamida 2ta belgi'),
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
			)
			.optional(),
		last_name: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, { message: t('Kamida 2ta belgi') })
			.max(50, { message: t('Max 50ta belgi') })
			.refine(
				(value) => {
					const startsWithNumber = /^\d/.test(value);
					const isOnlyNumber = /^\d+$/.test(value);
					return !(startsWithNumber && isOnlyNumber);
				},
				{
					message: t('Raqam bilan emas'),
				},
			)
			.optional(),
		email: z.optional(
			z.string().refine(checkEmailIsValid, { message: t("Email noto'g'ri") }),
		),
		photo: z.string().optional().nullable(),
		phone_number: z
			.string({ required_error: t('Majburiy maydon') })
			.refine((data) => isValidPhoneNumber(data), {
				message: t("Telefon raqam noto'g'ri"),
			})
			.optional(),
		file: z
			.custom<File>((v) => v instanceof File, {})
			.optional()
			.nullable(),
		file_preview_url: z.string().optional().nullable(),
	});
}

export type ProfileSchemaType = z.infer<ReturnType<typeof profileSchema>>;

export function createStudentProfilePayload(
	values: ProfileSchemaType,
	studentData: StudentStoreType,
) {
	const payload = {
		first_name: values?.first_name,
		last_name: values?.last_name,
		phone_number: values?.phone_number,
		photo: values?.photo!,
		created_by_id: studentData?.id!,
		branch_id: studentData?.active_branch_id!,
	};

	return payload;
}

// Change Password info form
export function profilePasswordFields(t: TFunction) {
	return z
		.object({
			password: z
				.string({
					required_error: t('Majburiy maydon'),
				})
				.min(5, {
					message: t('Kamida 5ta belgi'),
				}),
			confirmPassword: z
				.string({
					required_error: t('Confirm password is required'),
				})
				.min(5, {
					message: t('Kamida 5ta belgi'),
				}),
			newPassword: z.string({ required_error: t('Majburiy maydon') }).min(5, {
				message: t('Kamida 5ta belgi'),
			}),
		})
		.superRefine((values, ctx) => {
			if (values.confirmPassword !== values.newPassword) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Parollar mos kelmaydi'),
					path: ['confirmPassword'],
				});
			}
		});
}

export type ProfilePasswordFormSchemaType = z.infer<
	ReturnType<typeof profilePasswordFields>
>;
