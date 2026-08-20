import type { TFunction } from 'i18next';
import { z } from 'zod';
export function studentNotifications(t: TFunction) {
	return z.object({
		description: z
			.string({
				required_error: t('Majburiy maydon'),
			})
			.min(2, {
				message: t("Kamida 2 belgi bo'lishi kerak"),
			}),
	});
}

export type StudentNotificationsFormSchemaType = z.infer<
	ReturnType<typeof studentNotifications>
>;
