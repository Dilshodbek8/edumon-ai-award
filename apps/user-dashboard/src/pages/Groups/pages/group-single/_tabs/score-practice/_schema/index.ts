import { z } from 'zod';

import { AttendanceStatusEnum } from '@esm-front/shared/enum';

export const studentScorePracticeSchema = z.object({
	score_for_practice: z.array(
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

export type StudentScorePractice = z.infer<typeof studentScorePracticeSchema>;
