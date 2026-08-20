import type { TFunction } from 'i18next';
import { z } from 'zod';

export const formSchema = (t: TFunction, isBusinessOwner: boolean) => {
	return z
		.object({
			title: z
				.string({ required_error: t('Product nomi majburiy') })
				.min(2, {
					message: t('Product nomi minimal 2ta belgi'),
				})
				.max(1000, {
					message: t('Product nomi 1000 ta belgi.'),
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
			price: z
				.number({
					required_error: t('Product narxi majburiy'),
				})
				.min(0, {
					message: t('Majburiy maydon'),
				}),
			description: z.string({ required_error: t('Majburiy maydon') }),
			logo: z
				.custom<File>((v) => v instanceof File, {
					message: t('Majburiy maydon'),
				})
				.or(
					z.string({
						required_error: t('Majburiy maydon'),
					}),
				),
			branches: z.array(z.string()).optional(),
		})
		.superRefine((values, ctx) => {
			if (isBusinessOwner) {
				if (!values.branches || !values.branches.length) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Majburiy maydon'),
						path: ['branches'],
					});
				}
			} else if (!values.logo) {
				return ctx.addIssue({
					path: ['logo'],
					code: 'custom',
					message: t('Logo yuklash shart'),
				});
			}
		});
};

export type FormSchemaType = z.infer<ReturnType<typeof formSchema>>;

export const productFilterSchema = z.object({
	ids: z.array(z.string()).optional(),
});

export type ProductFilterSchemaType = z.infer<typeof productFilterSchema>;
