import type { TFunction } from 'i18next';
import { z } from 'zod';

export const smsSchema = (t: TFunction) =>
	z.object({
		description: z
			.string({
				required_error: t('Xabarni kiriting'),
			})
			.min(2, { message: t('Kamida 2ta belgi') }),
		smsSendProvider: z
			.enum(['sms', 'telegram'], {
				required_error: t('Xabar yuborish turini tanlang'),
			})
			.default('sms'),
	});

export type StudentSendSMSSchemaType = z.infer<ReturnType<typeof smsSchema>>;
