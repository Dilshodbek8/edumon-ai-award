import type { TFunction } from 'i18next';
import { z } from 'zod';

export function branchesFormSchema(t: TFunction) {
	return z.object({
		name: z
			.string({ required_error: t('Mayburiy maydon') })
			.min(1, {
				message: t('Kamida 1ta belgi'),
			})
			.max(500, {
				message: t("500 ta belgidan ko'p"),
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
		address: z
			.object({
				country_id: z.number().optional().nullable(),
				city_id: z.number().optional().nullable(),
				district_id: z.number().optional().nullable(),
				street: z.string().optional().nullable(),
				house_number: z.string().optional().nullable(),
				longitude: z.string().optional().nullable(),
				latitude: z.string().optional().nullable(),
				id: z.string().optional(),
			})
			.optional(),
	});
}

export type BranchFormSchemaType = z.infer<
	ReturnType<typeof branchesFormSchema>
>;
