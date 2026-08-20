import type { TFunction } from 'i18next';
import { z } from 'zod';

export const paySalarySchema = (t: TFunction) =>
	z.object({
		cash_register_id: z.string({
			required_error: t('Xamyon majburiy maydon'),
		}),
		transaction_type_id: z.string({
			required_error: t('Majburiy maydon'),
		}),
		payment_method_id: z.string({
			required_error: t('Majburiy maydon'),
		}),
		amount: z
			.number({ required_error: t('Majburiy maydon') })
			.min(1, { message: t("Summa 0 dan katta bo'lishi kerak") }),
		description: z
			.string()
			.max(1000, { message: t('Izoh 1000 ta belgi') })
			.optional(),
	});

export type PaySalaryFormSchemaType = z.infer<
	ReturnType<typeof paySalarySchema>
>;
