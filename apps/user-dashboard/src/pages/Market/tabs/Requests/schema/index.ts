import type { TFunction } from 'i18next';
import { z } from 'zod';

export function requestsFormSchema(_t: TFunction) {
	return z.object({
		product_id: z.string().optional(),
		status: z.string().optional(),
		date: z.object({
			from_date: z.date().optional(),
			to_date: z.date().optional(),
		}),
	});
}

export type RequestsFormSchema = z.infer<ReturnType<typeof requestsFormSchema>>;
