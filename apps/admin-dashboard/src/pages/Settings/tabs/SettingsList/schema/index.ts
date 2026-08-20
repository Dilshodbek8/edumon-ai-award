import { WeekDaysEnum } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function administrationSettingsSchema(t: TFunction) {
	return z.object({
		booking_moderators: z
			.array(z.string(), {
				required_error: t('Majburiy maydon'),
			})
			.min(1, t('Kamida bitta moderator tanlang')),

		working_days: z
			.array(z.nativeEnum(WeekDaysEnum), {
				required_error: t('Majburiy maydon'),
			})
			.min(1, t('Kamida bitta ish kuni tanlang')),

		work_start_time: z
			.string({
				required_error: t('Majburiy maydon'),
			})
			.regex(/^([01]\d|2[0-3]):([0-5]\d)$/, {
				message: t('Ish boshlash vaqti noto‘g‘ri formatda (HH:mm bo‘lishi kerak)'),
			}),

		work_end_time: z
			.string({
				required_error: t('Majburiy maydon'),
			})
			.regex(/^([01]\d|2[0-3]):([0-5]\d)$/, {
				message: t('Ish tugash vaqti noto‘g‘ri formatda (HH:mm bo‘lishi kerak)'),
			}),
	});
}

export type TAdministrationSchema = z.infer<
	ReturnType<typeof administrationSettingsSchema>
>;
