import type { TFunction } from 'i18next';
import { z } from 'zod';

export const studentStatFilterSchema = (
	t: TFunction,
	activeBranchId: string,
) => {
	return z.object({
		branch_ids: z
			.string({ required_error: t('Majburiy maydon') })
			.array()
			.min(1, t('Majburiy maydon'))
			.default([activeBranchId]),
		date: z
			.object({
				from_date: z.date({ required_error: t('Majburiy maydon') }),
				to_date: z.date({ required_error: t('Majburiy maydon') }),
			})
			.refine((x) => x.to_date >= x.from_date, {
				message: t("Oxirgi sana boshlang'ich sanadan keyin bo'lishi kerak."),
			}),
	});
};

export type StudentStatFilterType = z.infer<
	ReturnType<typeof studentStatFilterSchema>
>;
