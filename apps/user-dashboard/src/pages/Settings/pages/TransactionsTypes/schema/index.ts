import type { TFunction } from 'i18next';
import { z } from 'zod';

export const transactionTypeSchema = (t: TFunction) => {
	return z.object({
		name_uz: z
			.string({
				required_error: t('Tranzaksiya turi majburiy maydon'),
			})
			.max(100, {
				message: t('Tranzaksiya turi 100 ta belgi'),
			})
			.min(2, {
				message: t('Tranzaksiya turi minimal 2ta belgi'),
			}),
		branches: z.array(z.union([z.string(), z.null()]), {
			required_error: t('Branches is required field'),
		}),
		transaction_subject: z.enum(['OTHER', 'STAFF', 'STUDENT'], {
			required_error: t('Transaction subject is required field'),
		}),
		transaction_category: z
			.string({
				required_error: t('Transaction category is required field'),
			})
			.optional(),
	});
};

export type TTransactionTypeSchema = z.infer<
	ReturnType<typeof transactionTypeSchema>
>;
