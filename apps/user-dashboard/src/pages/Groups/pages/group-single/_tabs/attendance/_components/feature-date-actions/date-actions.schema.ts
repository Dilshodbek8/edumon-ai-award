import { isValid as dfIsValid, parse as dfParse } from 'date-fns';
import type { TFunction } from 'i18next';
import { z } from 'zod';
import { ATTENDANCE_DATE_FORMAT } from '../../attendance-instance';

export function attendanceDateActionsSchemaCancelLecture(_t: TFunction) {
	return z.object({
		description: z.string().optional(),
	});
}

export function attendanceDateActionsSchemaAssignTeacher(t: TFunction) {
	return z.object({
		original_teacher_id: z.string({
			required_error: t('Majburiy maydon'),
		}),
		substitute_teacher_id: z.string({
			required_error: t('Majburiy maydon'),
		}),
		is_salary_transferred: z.boolean().optional(),
		description: z.string().optional(),
		date: z
			.object({
				from: z
					.date({
						required_error: t('Majburiy maydon'),
					})
					.nullable(),
				to: z
					.date({
						required_error: t('Majburiy maydon'),
					})
					.nullable(),
			})
			.refine(
				(x) => {
					if (!x.from) return true;
					const today = new Date();
					today.setHours(0, 0, 0, 0);
					return x.from >= today;
				},
				{
					message: t("Sana bugungi kundan oldin bo'lishi mumkin emas"),
				},
			)
			.refine((x) => x.to! >= x.from!, {
				message: t("Oxirgi sana boshlang'ich sanadan keyin bo'lishi kerak."),
			}),
	});
}

export function moveGroupClassSchema(t: TFunction) {
	return z.object({
		description: z.string({ required_error: t('Majburiy maydon') }),
		date: z.preprocess((val) => {
			if (typeof val === 'string') {
				const parsed = dfParse(val, ATTENDANCE_DATE_FORMAT, new Date());
				return dfIsValid(parsed) ? parsed : undefined;
			}
			return val;
		}, z.date()),
	});
}

export type attendanceAssignTeacherSchemaType = z.infer<
	ReturnType<typeof attendanceDateActionsSchemaAssignTeacher>
>;

export type attendanceCancelLectureSchemaType = z.infer<
	ReturnType<typeof attendanceDateActionsSchemaCancelLecture>
>;

export type moveGroupClassSchemaType = z.infer<
	ReturnType<typeof moveGroupClassSchema>
>;
