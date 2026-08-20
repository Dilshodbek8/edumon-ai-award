import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export function moderatorsSchema(t: TFunction) {
	return z.object({
		first_name: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, {
				message: t('Majburiy maydon'),
			})
			.refine((value) => value.trim() !== '', {
				message: t('Majburiy maydon'),
			}),
		last_name: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, {
				message: t('Majburiy maydon'),
			})
			.refine((value) => value.trim() !== '', {
				message: t('Majburiy maydon'),
			}),
		phone_number: z.string().refine((data) => isValidPhoneNumber(data), {
			message: t("Telefon raqam noto'g'ri"),
		}),
		virtual_role_id: z.string({ required_error: t('Majburiy maydon') }).min(1, {
			message: t('Majburiy maydon'),
		}),
		password: z.string().min(6, {
			message: t('Majburiy maydon'),
		}),
	});
}

export type ModeratorsSchema = z.infer<ReturnType<typeof moderatorsSchema>>;
