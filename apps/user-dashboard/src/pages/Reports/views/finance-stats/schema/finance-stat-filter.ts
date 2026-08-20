import { t } from 'i18next';
import { z } from 'zod';

export const financeStatFilterSchema = () => {
	return z.object({
		date: z
			.object({
				from_date: z.date({ required_error: t('Majburiy maydon') }),
				to_date: z.date({ required_error: t('Majburiy maydon') }),
			})
			.refine((x) => x.to_date >= x.from_date, {
				message: t("Oxirgi sana boshlang'ich sanadan keyin bo'lishi kerak."),
			}),
		cash_register_id: z.string().nullish().optional(),
	});
};

export type FinanceStatFilterType = z.infer<
	ReturnType<typeof financeStatFilterSchema>
>;
