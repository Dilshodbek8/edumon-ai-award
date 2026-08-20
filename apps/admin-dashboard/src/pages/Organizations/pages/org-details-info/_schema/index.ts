import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export const organizationDetailsSchema = (t: TFunction) =>
	z.object({
		name: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, {
				message: t('Majburiy maydon'),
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
		address: z
			.object({
				id: z.string().optional(),
				country_id: z.number().optional(),
				city_id: z.number().optional(),
				district_id: z.number().optional(),
				street: z.string().optional().nullable(),
				house_number: z.string().optional().nullable(),
				longitude: z.string().nullable().optional(),
				latitude: z.string().nullable().optional(),
			})
			.optional(),
		logo: z
			.custom<File>((value) => value instanceof File)
			.or(z.string())
			.nullable()
			.optional(),
		phone_number: z
			.string({ required_error: t('Majburiy maydon') })
			.refine((data) => isValidPhoneNumber(data), {
				message: t("Telefon raqam noto'g'ri"),
			}),
		business_owner: z.object({
			phone_number: z
				.string({
					required_error: t('Majburiy maydon'),
				})
				.refine((data) => isValidPhoneNumber(data), {
					message: t("Telefon raqam noto'g'ri"),
				}),
			id: z.string().optional(),
			first_name: z.string({
				required_error: t('Majburiy maydon'),
			}),
			last_name: z.string({
				required_error: t('Majburiy maydon'),
			}),
			isBusinessOwner: z.boolean().optional().default(false),
			photoURL: z.string().optional(),
		}),
		branch_name: z.string().optional(),
	});

export type OrganizationFormSchemaType = z.infer<
	ReturnType<typeof organizationDetailsSchema>
>;
