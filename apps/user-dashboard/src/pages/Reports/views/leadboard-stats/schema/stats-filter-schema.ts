import type { TFunction } from 'i18next';
import { z } from 'zod';

export default function statsFilterSchema(t: TFunction) {
	return z.object({
		manager_id: z.string().nullish().optional(),
		lead_source_id: z.string().nullish().optional(),
		date: z
			.object({
				from_date: z.date({ required_error: t('Majburiy maydon') }),
				to_date: z.date({ required_error: t('Majburiy maydon') }),
			})
			.refine((x) => x.to_date >= x.from_date, {
				message: t("Oxirgi sana boshlang'ich sanadan keyin bo'lishi kerak."),
			}),
	});
}

export type TStatsFilter = z.infer<ReturnType<typeof statsFilterSchema>>;
