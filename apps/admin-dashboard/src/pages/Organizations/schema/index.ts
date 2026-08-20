import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export const organizationSchema = (
	t: TFunction,
	isBranchNameRequired = false,
) =>
	z
		.object({
			name: z
				.string({ required_error: t('Majburiy maydon') })
				.min(2, { message: t('Majburiy maydon') })
				.refine((value) => !(/^\d/.test(value) && /^\d+$/.test(value)), {
					message: t('Raqam bilan emas'),
				}),
			address: z
				.object({
					country_id: z.number().nullable().optional(),
					city_id: z.number().nullable().optional(),
					district_id: z.number().nullable().optional(),
					street: z.string().nullable().optional(),
					house_number: z.string().nullable().optional(),
					longitude: z.string().nullable().optional(),
					latitude: z.string().nullable().optional(),
					id: z.string().optional(),
				})
				.optional(),
			branch_name: z.string().optional(),
			logo: z
				.custom<File>((v) => v instanceof File)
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
					.string({ required_error: t('Majburiy maydon') })
					.refine((data) => isValidPhoneNumber(data), {
						message: t("Telefon raqam noto'g'ri"),
					}),
				id: z.string().optional(),
				first_name: z.string({ required_error: t('Majburiy maydon') }),
				last_name: z.string({ required_error: t('Majburiy maydon') }),
			}),
		})
		.superRefine((values, ctx) => {
			if (!isBranchNameRequired) {
				if (!values?.branch_name) {
					ctx.addIssue({
						code: 'custom',
						message: t('Majburiy maydon'),
						path: ['branch_name'],
					});
				}
			}
		});

export type OrganizationFormSchemaType = z.infer<
	ReturnType<typeof organizationSchema>
>;

export const organizationResetDefaultValues =
	(): Partial<OrganizationFormSchemaType> => ({
		name: undefined,
		address: undefined,
		logo: undefined,
		phone_number: undefined,
		business_owner: undefined,
	});
