import type { TFunction } from 'i18next';
import { z } from 'zod';

export function entHistorySchema(_t: TFunction) {
	return z.object({
		date: z
			.object({
				from_date: z.date().optional(),
				to_date: z.date().optional(),
			})
			.optional(),
	});
}

export type EntHistorySchemaType = z.infer<ReturnType<typeof entHistorySchema>>;
