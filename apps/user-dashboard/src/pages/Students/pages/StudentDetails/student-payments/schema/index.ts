import type { TFunction } from 'i18next';
import { z } from 'zod';

export function studentPaymentSchema(t: TFunction) {
	return z.object({
		date: z
			.object({
				from: z
					.date({
						required_error: t('Date is required'),
					})
					.optional(),
				to: z
					.date({
						required_error: t('Date is required'),
					})
					.optional(),
			})
			.optional(),
	});
}

export type StudentPaymentSchema = z.infer<
	ReturnType<typeof studentPaymentSchema>
>;
