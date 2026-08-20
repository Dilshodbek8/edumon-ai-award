import { SubscriptionStatus } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function orgSubscriptionPlansFormSchema(t: TFunction) {
	return z
		.object({
			plan: z.object({
				plan_id: z.string({ required_error: t('Majburiy maydon') }),
				plan_price_id: z
					.string({ required_error: t('Majburiy maydon') })
					.optional(),
			}),
		})
		.superRefine((data, ctx) => {
			if (!data.plan.plan_price_id) {
				ctx.addIssue({
					code: 'custom',
					message: t('Majburiy maydon'),
					path: ['plan', 'plan_price_id'],
				});
			}
		});
}

export type OrgSubscriptionPlansFormSchema = z.infer<
	ReturnType<typeof orgSubscriptionPlansFormSchema>
>;

export function orgSubscriptionEditSchema(t: TFunction) {
	return z
		.object({
			status: z.nativeEnum(SubscriptionStatus, {
				required_error: t('Majburiy maydon'),
			}),
			end_date: z.date({ required_error: t('Majburiy maydon') }),
		})
		.superRefine((data, ctx) => {
			if (data.end_date && data.end_date.getTime() <= Date.now()) {
				ctx.addIssue({
					code: 'custom',
					message: t('Sana kelajakda bo‘lishi kerak'),
					path: ['end_date'],
				});
			}
		});
}

export type OrgSubscriptionEditSchema = z.infer<
	ReturnType<typeof orgSubscriptionEditSchema>
>;
