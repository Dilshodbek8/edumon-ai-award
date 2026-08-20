import type { TFunction } from 'i18next';
import { z } from 'zod';

export const transactionFilterSchema = (t: TFunction) =>
	z.object({
		date: z
			.object({
				from: z.date(),
				to: z.date(),
			})
			.refine((x) => x.to! >= x.from!, {
				message: t("Oxirgi sana boshlang'ich sanadan keyin bo'lishi kerak."),
			}),
		cash_register_id: z.string().optional(),
		transaction_type_id: z.string().optional(),
		transactions_category_id: z.string().optional(),
	});

export type TransactionFilterSchema = z.infer<
	ReturnType<typeof transactionFilterSchema>
>;
