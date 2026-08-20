import type { TFunction } from 'i18next';
import { z } from 'zod';

export function generalSettingsSchema(t: TFunction, isBusinessOwner: boolean) {
	return z
		.object({
			is_student_payment_deduction_affects_teacher_salary: z.boolean().optional(),
			branches: z.array(z.string()).optional(),
			currency_code: z.string({ required_error: t('Majburiy maydon') }),
			is_student_telegram_connection_required: z.boolean().optional(),
			is_staff_telegram_connection_required: z.boolean().optional(),
			is_student_eligible_to_use_ai_in_resources_section: z.boolean().optional(),
			is_attendance_by_working_hours: z.boolean().optional(),
			work_start_time: z.string().optional(),
			work_end_time: z.string().optional(),
			working_days: z.array(z.string()).optional(),
			daily_work_hours: z
				.number()
				.min(1, { message: t('Majburiy maydon') })
				.max(24)
				.nullable()
				.optional(),
		})
		.superRefine((data, ctx) => {
			if (isBusinessOwner && (!data.branches || !data.branches.length)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t('Majburiy maydon'),
					path: ['branches'],
				});
			}
		});
}

export type GeneralSchemaType = z.infer<
	ReturnType<typeof generalSettingsSchema>
>;
