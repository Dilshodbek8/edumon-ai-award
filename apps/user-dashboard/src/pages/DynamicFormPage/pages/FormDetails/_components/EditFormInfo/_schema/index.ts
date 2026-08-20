import type { TFunction } from 'i18next';
import { z } from 'zod';

export const editFormInfoSchema = (t: TFunction) =>
	z
		.object({
			name: z.string({ required_error: t('Majburiy maydon') }),
			description: z.string({ required_error: t('Majburiy maydon') }),
			file: z
				.custom<File>((v) => v instanceof File)
				.or(z.string())
				.nullable()
				.optional(),
			leadSourceId: z.string({ required_error: t('Majburiy maydon') }),
			leadSectionId: z.string({ required_error: t('Majburiy maydon') }),
		})
		.superRefine((data, ctx) => {
			if (data.name.trim() === '') {
				ctx.addIssue({
					code: 'custom',
					message: t('Majburiy maydon'),
					path: ['name'],
				});
			}
		});

export type FormEditInfoType = z.infer<ReturnType<typeof editFormInfoSchema>>;
