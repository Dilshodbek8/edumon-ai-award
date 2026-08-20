import type { TFunction } from 'i18next';
import { z } from 'zod';

export const formSchema = (t: TFunction, isBusinessOwner: boolean) => {
	return z
		.object({
			fixed_coin: z
				.boolean({
					required_error: t('Majburiy maydon'),
				})
				.default(false),
			min_coin: z
				.number({
					required_error: t('min coin majburiy'),
				})
				.min(1, {
					message: t('min coin kamida 1 tadan iborat boʻlishi kerak.'),
				})

				.positive()
				.nullable()
				.optional(),
			max_coin: z
				.number({
					required_error: t('max coin majburiy'),
				})
				.min(1, {
					message: t('max coin kamida 1 tadan iborat boʻlishi kerak.'),
				})

				.positive(),
			branches: z.array(z.string()).optional(),
			auto_coin_type_id: z.string({
				required_error: t('Majburiy maydon'),
			}),
		})
		.superRefine((data, ctx) => {
			if (isBusinessOwner && (!data.branches || !data.branches.length)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Majburiy maydon'),
					path: ['branches'],
				});
			}
		});
};

export type AutoCoinFormSchemaType = z.infer<ReturnType<typeof formSchema>>;
