import { AttendanceStatusEnum } from '@esm-front/shared/enum';
import { z } from 'zod';

export const groupSingleActivityFormSchema = z.object({
	students_active: z.array(
		z.object({
			id: z.string(),
			student_id: z.string(),
			attendance_type: z.nativeEnum(AttendanceStatusEnum),
			score_for_homework: z.number(),
			score_for_practice: z.number(),
			score_for_activeness: z.number(),
		}),
	),
});

export type GroupSingleActivityFormSchema = z.infer<
	typeof groupSingleActivityFormSchema
>;
