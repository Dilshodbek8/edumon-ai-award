import type { TFunction } from 'i18next';
import { z } from 'zod';

export function dashboardSchema(t: TFunction) {
	return z.object({
		date: z.object({
			from: z.date().optional(),
			to: z.date().optional(),
		}),
		group_id: z
			.string({ required_error: t('Guruhni kiritish majburiy') })
			.optional(),
	});
}

export type DashboardSchemaType = z.infer<ReturnType<typeof dashboardSchema>>;
