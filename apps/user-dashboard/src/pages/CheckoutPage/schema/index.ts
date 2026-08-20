import type { TFunction } from 'i18next';
import { z } from 'zod';

export function checkoutSchema(t: TFunction) {
	return z
		.object({
			name: z
				.string({ required_error: t('Kassa nomi majburiy maydon') })
				.min(2, {
					message: t('Kassa nomi minimal 2ta belgi'),
				})
				.refine(
					(value) => {
						// Check if the value starts with a number
						const startsWithNumber = /^\d/.test(value);
						// Ensure the value is not only a number
						const isOnlyNumber = /^\d+$/.test(value);

						// If it starts with a number and is only a number, fail the validation
						return !(startsWithNumber && isOnlyNumber);
					},
					{
						message: t('Raqam bilan emas'),
					},
				),
			transfer_to_main: z.boolean().default(false),
			initialPrice: z.string().optional(),
		})
		.superRefine((data, ctx) => {
			if (data?.name?.trim() === '') {
				ctx.addIssue({
					path: ['name'],
					message: t('Majburiy maydon'),
					code: z.ZodIssueCode.custom,
				});
			}
		});
}

export type checkoutFormSchemaType = z.infer<ReturnType<typeof checkoutSchema>>;
