import type { TFunction } from 'i18next';
import { z } from 'zod';

export function scoreStudentHomeworkSchema(t: TFunction) {
	return z.object({
		feedback: z
			.string({ required_error: t('Majburiy maydon') })
			.min(1, t('Majburiy maydon'))
			.nullable(),
		score_for_homework: z
			.number({
				required_error: t('Majburiy maydon'),
			})
			.min(0, t("Ball manfiy bo'lmasligi kerak")),
	});
}

export type ScoreStudentHomeworkSchemaType = z.infer<
	ReturnType<typeof scoreStudentHomeworkSchema>
>;
