import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import * as z from 'zod';

export const studentAuthSchema = (t: TFunction) =>
	z.object({
		phone_number: z
			.string({ required_error: t('Majburiy maydon') })
			.refine((data) => isValidPhoneNumber(data), {
				message: t("Telefon raqam noto'g'ri"),
			}),
		password: z
			.string({ required_error: t('Password is required') })
			.min(6)
			.max(20, {
				message: t('Password must be at most 20 characters'),
			}),
		remember_me: z.boolean().default(false),
	});

export type StudentAuthSchemaType = z.infer<
	ReturnType<typeof studentAuthSchema>
>;
export const verificationFormSchema = (t: TFunction) =>
	z.object({
		otp: z
			.string({ required_error: t('Majburiy maydon') })
			.min(6, t("Tasdiqlash kodini 6 ta belgidan iborat bo'lishi shart")),
	});

export type VerificationFormSchemaType = z.infer<
	ReturnType<typeof verificationFormSchema>
>;

export const resetPasswordSchema = (t: TFunction) =>
	z
		.object({
			password: z
				.string({ required_error: t('Parol kiritilmadi') })
				.min(2, t("Parol kamida 2 ta belgidan iborat bo'lishi shart")),
			confirm_password: z
				.string({ required_error: t('Parol kiritilmadi') })
				.min(2, t("Parol kamida 2 ta belgidan iborat bo'lishi shart")),
		})
		.superRefine((data, ctx) => {
			if (data.password !== data.confirm_password) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Parollar mos emas'),
					path: ['confirm_password'],
				});
			}
		});

export type ResetPasswordSchemaType = z.infer<
	ReturnType<typeof resetPasswordSchema>
>;

export const forgotFormSchema = (t: TFunction) =>
	z.object({
		phone_number: z
			.string({ required_error: t('Telefon raqam kiritilmadi') })
			.refine((data) => isValidPhoneNumber(data), {
				message: t("Telefon raqam noto'g'ri"),
			}),
	});

export type ForgotFormSchemaType = z.infer<ReturnType<typeof forgotFormSchema>>;
