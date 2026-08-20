import { t } from 'i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';
export const studentTelegramSchema = () =>
	z.object({
		phoneNumber: z
			.string({ required_error: t('Majburiy maydon') })
			.refine((data) => isValidPhoneNumber(data), {
				message: t("Telefon raqam noto'g'ri"),
			}),
	});

export type StudentTelegramSchemaType = z.infer<
	ReturnType<typeof studentTelegramSchema>
>;
