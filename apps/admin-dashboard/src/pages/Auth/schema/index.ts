import type { TFunction } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export const loginFormSchema = (t: TFunction) =>
	z.object({
		phone_number: z
			.string({ required_error: t('Telefon raqam kiritilmadi') })
			.refine((data) => isValidPhoneNumber(data), {
				message: t("Telefon raqam noto'g'ri"),
			}),
		password: z
			.string({ required_error: t('Parol kiritilmadi') })
			.min(4, { message: t('Kamida 4ta belgi') }),
	});

export type AdminAuthSchemaType = z.infer<ReturnType<typeof loginFormSchema>>;
