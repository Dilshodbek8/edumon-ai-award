import { ExtendedBillingInterval } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function createPlanSchema(t: TFunction) {
	return z.object({
		name: z.string({ required_error: t('Majburiy maydon') }),
		description: z.string().nullish(),

		isPopular: z.boolean({ required_error: t('Majburiy maydon') }),
		isPublic: z.boolean({ required_error: t('Majburiy maydon') }),

		// limits
		limits: z.array(
			z.object({
				id: z.string().optional(),
				limit: z.number().min(1, {
					message: t('Maydon majburiy'),
				}),
				plan_usage_type_id: z
					.string({
						required_error: t('Majburiy maydon'),
					})
					.min(1, {
						message: t('Majburiy maydon'),
					}),
			}),
		),

		// features
		features: z
			.array(z.string({ required_error: t('Majburiy maydon') }), {
				required_error: t('Majburiy maydon'),
			})
			.min(1, {
				message: t('Maydon majburiy'),
			}),

		// prices

		prices: z.array(
			z.object({
				id: z.string().optional(),
				amount: z.number({ required_error: t('Majburiy maydon') }),
				interval: z.nativeEnum(ExtendedBillingInterval, {
					required_error: t('Majburiy maydon'),
				}),
				interval_count: z.number().min(1).optional(),
				currency_id: z.string({ required_error: t('Majburiy maydon') }).min(1, {
					message: t('Maydon majburiy'),
				}),
			}),
		),
	});
}

export type CreatePlanSchemaType = z.infer<ReturnType<typeof createPlanSchema>>;
