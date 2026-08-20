import type { TFunction } from 'i18next';
import { z } from 'zod';

export function assignTeacherSchema(t: TFunction) {
	return z.object({
		substitute_teacher_id: z.string({
			required_error: t('Majburiy maydon'),
		}),
		is_salary_transferred: z.boolean({
			required_error: t('Majburiy maydon'),
		}),
		description: z.string().optional(),
		date: z
			.object({
				from: z.date({
					required_error: t('Majburiy maydon'),
				}),
				to: z.date({
					required_error: t('Majburiy maydon'),
				}),
			})
			.refine((x) => x.to! >= x.from!, {
				message: t("Oxirgi sana boshlang'ich sanadan keyin bo'lishi kerak."),
			}),
	});
}

export type attendanceAssignTeacherSchemaType = z.infer<
	ReturnType<typeof assignTeacherSchema>
>;
