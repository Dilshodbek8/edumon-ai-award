import type { TFunction } from 'i18next';
import { z } from 'zod';

export const countryFormSchema = (t: TFunction) => {
	return z.object({
		name_uz: z
			.string()
			.min(2, {
				message: t('Kamida 2ta belgi'),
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
					message: 'Raqam bilan emas',
				},
			),
		name_ru: z
			.string()
			.min(2, {
				message: t('Kamida 2ta belgi'),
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
					message: 'Raqam bilan emas',
				},
			),
		name_en: z
			.string()
			.min(2, {
				message: t('Kamida 2ta belgi'),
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
					message: 'Raqam bilan emas',
				},
			),
	});
};

export type CountryFormSchemaType = z.infer<
	ReturnType<typeof countryFormSchema>
>;
