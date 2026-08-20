import type { TFunction } from 'i18next';
import { z } from 'zod';

export function sendGroupSmsSchema(t: TFunction) {
	return z.object({
		message: z.string({ required_error: t('Xabar kiriting') }).min(2, {
			message: t('Xabar minimal 2ta belgi'),
		}),
	});
}

export type SendGroupSmsSchema = z.infer<ReturnType<typeof sendGroupSmsSchema>>;
