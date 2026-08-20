import type { TFunction } from 'i18next';
import { z } from 'zod';

export function studentActivenessSchema(t: TFunction) {
	return z.object({
		group_id: z.string().optional(),
		date: z.object({
			from: z
				.date({
					required_error: t('Date is required'),
				})
				.optional(),
			to: z
				.date({
					required_error: t('Date is required'),
				})
				.optional(),
		}),
	});
}

export type StudentActivenessSchema = z.infer<
	ReturnType<typeof studentActivenessSchema>
>;
