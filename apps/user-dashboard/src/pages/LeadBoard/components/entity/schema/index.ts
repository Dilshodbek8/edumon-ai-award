import { StudentStatusInGroup } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const entSchema = (t: TFunction) => {
	const requiredError = t('Majburiy maydon');

	return z
		.object({
			group_id: z.string({ required_error: requiredError }),
			lead_id: z.string(),
			status: z.nativeEnum(StudentStatusInGroup, {
				required_error: requiredError,
			}),
			start_date: z.date().optional(),
		})
		.superRefine((data, ctx) => {
			if (data.status === StudentStatusInGroup.ACTIVE && !data.start_date) {
				ctx.addIssue({
					code: 'custom',
					message: requiredError,
					path: ['start_date'],
				});
			}
		});
};

export type TEntSchema = z.infer<ReturnType<typeof entSchema>>;
