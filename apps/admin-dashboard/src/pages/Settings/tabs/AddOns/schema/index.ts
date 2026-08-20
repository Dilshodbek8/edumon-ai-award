import { BillingInterval } from '@esm-front/shared';
import type { TFunction } from 'i18next';
import z from 'zod';

export default function addOnsSchema(t: TFunction) {
	return z
		.object({
			name_uz: z
				.string({
					required_error: t('Majburiy maydon'),
				})
				.min(2, t('Kamida 2 ta belgi bo‘lishi kerak'))
				.max(100, t('100 belgidan oshmasligi kerak')),

			name_ru: z
				.string({
					required_error: t('Majburiy maydon'),
				})
				.min(2, t('Kamida 2 ta belgi bo‘lishi kerak'))
				.max(100, t('100 belgidan oshmasligi kerak')),

			name_en: z
				.string({
					required_error: t('Majburiy maydon'),
				})
				.min(2, t('Kamida 2 ta belgi bo‘lishi kerak'))
				.max(100, t('100 belgidan oshmasligi kerak')),

			description_uz: z
				.string()
				.max(500, t('Izoh 500 belgidan oshmasligi kerak'))
				.optional(),

			description_ru: z
				.string()
				.max(500, t('Izoh 500 belgidan oshmasligi kerak'))
				.optional(),

			description_en: z
				.string()
				.max(500, t('Izoh 500 belgidan oshmasligi kerak'))
				.optional(),

			price: z
				.number({
					required_error: t('Majburiy maydon'),
					invalid_type_error: t('Faqat raqam kiritilishi kerak'),
				})
				.nonnegative(t('Narx manfiy bo‘lishi mumkin emas'))
				.max(1000000000000, t('Maksimal qiymat 1,000,000,000 bo‘lishi mumkin')),

			currency_id: z.string({
				required_error: t('Majburiy maydon'),
			}),

			usage_type_id: z
				.string({
					required_error: t('Majburiy maydon'),
				})
				.min(2, t('Kamida 2 ta belgi bo‘lishi kerak')),

			quantity: z
				.number({
					required_error: t('Majburiy maydon'),
					invalid_type_error: t('Faqat raqam kiritilishi kerak'),
				})
				.int(t('Faqat butun son bo‘lishi kerak'))
				.positive(t('Miqdor 0 dan katta bo‘lishi kerak'))
				.max(1000000, t('Maksimal miqdor 1,000,000 bo‘lishi mumkin')),

			credits_per_period: z
				.number({
					required_error: t('Majburiy maydon'),
					invalid_type_error: t('Faqat raqam kiritilishi kerak'),
				})
				.int(t('Faqat butun son bo‘lishi kerak'))
				.nonnegative(t('Qiymat manfiy bo‘lishi mumkin emas'))
				.max(1000000, t('Maksimal qiymat 1,000,000 bo‘lishi mumkin'))
				.optional()
				.nullable(),

			billing_interval: z
				.union([z.nativeEnum(BillingInterval), z.literal('').transform(() => null)])
				.nullable(),

			is_recurring: z
				.boolean({
					required_error: t('Majburiy maydon'),
				})
				.default(false),

			planUsageTypesRefiner: z.string().optional(),
			currencyIdentifier: z.string().optional(),
		})
		.superRefine((values, ctx) => {
			if (values.is_recurring && !values.credits_per_period) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Credits per period is required'),
					path: ['credits_per_period'],
				});
			}
			// Recurring addons must define a billing cycle — the backend rejects
			// a recurring addon without one (it would otherwise default to MONTH).
			if (values.is_recurring && !values.billing_interval) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Majburiy maydon'),
					path: ['billing_interval'],
				});
			}
		});
}

export type TAddOnsSchema = z.infer<ReturnType<typeof addOnsSchema>>;
