import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export const loginFormSchema = (t: TFunction) =>
	z.object({
		phone_number: z
			.string({ required_error: t('Telefon raqam kiritilmadi') })
			.refine((data) => isValidPhoneNumber(data), {
				message: t("Telefon raqam noto'g'ri"),
			}),
		password: z
			.string({ required_error: t('Parol kiritilmadi') })
			.min(2, t("Parol kamida 2 ta belgidan iborat bo'lishi shart")),
		remember: z.boolean().default(false),
	});

export type LoginFormSchemaType = z.infer<ReturnType<typeof loginFormSchema>>;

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
