import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export function addSectionFormSchema(t: TFunction) {
	return z.object({
		name: z
			.string({
				required_error: t('Majburiy maydon'),
			})
			.refine(
				(value) => {
					const startsWithNumber = /^\d/.test(value);
					const isOnlyNumber = /^\d+$/.test(value);

					return !(startsWithNumber && isOnlyNumber);
				},
				{
					message: t('Raqam bilan emas'),
				},
			),
		surname: z
			.string({
				required_error: t('Majburiy maydon'),
			})
			.refine(
				(value) => {
					const startsWithNumber = /^\d/.test(value);
					const isOnlyNumber = /^\d+$/.test(value);

					return !(startsWithNumber && isOnlyNumber);
				},
				{
					message: t('Raqam bilan emas'),
				},
			),
		phone_number: z.string().refine((data) => isValidPhoneNumber(data), {
			message: t("Telefon raqam noto'g'ri"),
		}),
		lead_source_id: z.string({ required_error: t('Majburiy maydon') }),
		manager_id: z.string({ required_error: t('Majburiy maydon') }),
	});
}

export type AddSectionFormSchemaType = z.infer<
	ReturnType<typeof addSectionFormSchema>
>;
