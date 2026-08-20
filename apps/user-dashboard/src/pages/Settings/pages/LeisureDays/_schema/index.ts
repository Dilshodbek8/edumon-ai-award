import type { TFunction } from 'i18next';
import { z } from 'zod';

export const dayOffFormSchema = (t: TFunction, isBusinessOwner: boolean) =>
	z
		.object({
			description: z.string({ required_error: t('Majburiy maydon') }).min(2, {
				message: t("Kamida 2 belgi bo'lishi kerak"),
			}),
			date: z
				.object({
					from: z.date({
						required_error: t('Majburiy maydon'),
					}),
					to: z.date({
						required_error: t('Majburiy maydon'),
					}),
				})
				.refine((x) => x.to! >= x.from!, {
					message: t("Oxirgi sana boshlang'ich sanadan keyin bo'lishi kerak."),
				}),
			branch_id: z.array(z.string()).optional(),
			is_salary_calculated_on_holidays: z.boolean().optional(),
		})
		.superRefine((data, ctx) => {
			if (isBusinessOwner && (!data.branch_id || !data.branch_id.length)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Majburiy maydon'),
					path: ['branch_id'],
				});
			} else if (data?.description?.trim() === '') {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Majburiy maydon'),
					path: ['description'],
				});
			}
		});

export type dayOffFormSchemaType = z.infer<ReturnType<typeof dayOffFormSchema>>;
