import type { TFunction } from 'i18next';
import { z } from 'zod';

export const integrationsSchema = (t: TFunction) =>
	z
		.object({
			email: z
				.string({ required_error: t('Majburiy maydon') })
				.email({ message: t("Email noto'g'ri") }),
			password: z
				.string({ required_error: t('Majburiy maydon') })
				.min(3, { message: t("Parol 3ta belgidan kam bo'lmasin") })
				.regex(/[a-zA-Z]/, {
					message: t('Majburiy maydon'),
				})
				.regex(/\d/, {
					message: t('Majburiy maydon'),
				}),
		})
		.superRefine((data, ctx) => {
			if (data?.email.trim() === '') {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Majburiy maydon'),
					path: ['email'],
				});
			}

			if (data?.email.trim() === '') {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Majburiy maydon'),
					path: ['email'],
				});
			}

			if (data?.password.trim() === '') {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Majburiy maydon'),
					path: ['password'],
				});
			}
		});

export type integrationsSchemaType = z.infer<
	ReturnType<typeof integrationsSchema>
>;
