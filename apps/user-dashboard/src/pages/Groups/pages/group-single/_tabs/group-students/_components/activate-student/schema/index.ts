import { StudentStatusInGroup } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const studentActiveSchema = (t: TFunction) => {
	return z
		.object({
			started_date: z
				.date({ required_error: t('Majburiy maydon') })
				.nullable()
				.optional(),
			status_in_group: z.nativeEnum(StudentStatusInGroup, {
				required_error: t('Majburiy maydon'),
			}),
		})
		.superRefine((data, ctx) => {
			if (!data?.started_date) {
				ctx.addIssue({
					code: 'custom',
					message: t('Majburiy maydon'),
					path: ['started_date'],
				});
			}
		});
};

export type studentActiveSchemaType = z.infer<
	ReturnType<typeof studentActiveSchema>
>;
