import type { TFunction } from 'i18next';
import { z } from 'zod';

export function attendanceFormSchema(t: TFunction) {
	return z.object({
		theme_id: z.string({ required_error: t('Majburiy maydon') }),
		formatted_date: z.string().optional(),
	});
}

export type AttendanceFormSchema = z.infer<
	ReturnType<typeof attendanceFormSchema>
>;
