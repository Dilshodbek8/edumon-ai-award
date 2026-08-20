import type { TFunction } from 'i18next';
import { z } from 'zod';

const formSchema = (t: TFunction) =>
	z
		.object({
			name: z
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
				),
			description: z.string().optional(),
			lead_source_id: z.string({
				required_error: t('Majburiy maydon'),
			}),
			banner_img: z.string().optional(),
			file: z
				.custom<File>((v) => v instanceof File, {})
				.optional()
				.nullable(),
			lead_section_id: z.string({
				required_error: t('Majburiy maydon'),
			}),
		})
		.superRefine((data, ctx) => {
			if (data.name.trim() === '') {
				ctx.addIssue({
					path: ['name'],
					message: t('Majburiy maydon'),
					code: z.ZodIssueCode.custom,
				});
			}
		});

type formSchemaType = z.infer<ReturnType<typeof formSchema>>;

export { formSchema, type formSchemaType };
