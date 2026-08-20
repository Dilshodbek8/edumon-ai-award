import type { TFunction } from 'i18next';
import { z } from 'zod';

export const leadSourceFormSchema = (t: TFunction) =>
	z
		.object({
			name: z.string({ required_error: t('Lead source name is required') }).refine(
				(value) => {
					const startsWithNumber = /^\d/.test(value);
					const isOnlyNumber = /^\d+$/.test(value);
					return !(startsWithNumber && isOnlyNumber);
				},
				{
					message: t('Raqam bilan emas'),
				},
			),
			show_lead_section: z.boolean().optional(),
			lead_section_id: z.string().optional(),
		})
		.superRefine((data, ctx) => {
			if (data.name.trim() === '') {
				ctx.addIssue({
					path: ['name'],
					message: t('Majburiy maydon'),
					code: z.ZodIssueCode.custom,
				});
			}
			if (data?.show_lead_section) {
				if (!data?.lead_section_id) {
					ctx.addIssue({
						path: ['lead_section_id'],
						message: t('Majburiy maydon'),
						code: z.ZodIssueCode.custom,
					});
				}
			}
		});

export type leadSourceFormSchemaType = z.infer<
	ReturnType<typeof leadSourceFormSchema>
>;
