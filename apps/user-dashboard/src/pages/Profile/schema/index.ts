import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export function profileSchema(t: TFunction) {
	return z.object({
		first_name: z
			.string({ required_error: t('Ismni kiritish majburiy') })
			.min(2, {
				message: t('Kamida 2ta belgi'),
			})
			.max(50, { message: t('Ism must be less than 50 characters') })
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
		photo: z.string().optional().nullable(),
		file: z
			.custom<File>((v) => v instanceof File, {})
			.optional()
			.nullable(),
		file_preview_url: z.string().optional().nullable(),
		phone_number: z
			.string()
			.refine(
				(data) => {
					if (data) isValidPhoneNumber(data);
					return true;
				},
				{
					message: t("Telefon raqami noto'g'ri"),
				},
			)
			.optional(),
	});
}

export type ProfileFormSchemaType = z.infer<ReturnType<typeof profileSchema>>;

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
					required_error: t('Ushbu maydon majburiy'),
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
