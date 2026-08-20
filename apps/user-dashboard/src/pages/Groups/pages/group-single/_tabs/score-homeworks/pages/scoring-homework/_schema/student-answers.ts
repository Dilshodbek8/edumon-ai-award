import { HomeworkThemeCreationDto } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export function studentAnswerSchema(t: TFunction) {
	return z
		.object({
			file: z
				.custom<File>((value) => value instanceof File)
				.or(z.string())
				.optional(),
			description: z.string().optional().nullable(),
			type: z.nativeEnum(HomeworkThemeCreationDto).optional(),
			test_answer_ids: z.array(z.string()).optional(),
			homework_id: z.string().optional(),
			file_url: z.string().optional(),
		})
		.superRefine((data, ctx) => {
			if (data.type === HomeworkThemeCreationDto.FILE) {
				if (!data?.file && !data?.file_url) {
					ctx.addIssue({
						code: 'custom',
						message: t('Ushbu maydonlardan birini tanlang'),
					});
				}
			} else if (data?.type === HomeworkThemeCreationDto.TEST) {
				if (!data?.test_answer_ids) {
					ctx.addIssue({
						code: 'custom',
						message: t('Majburiy maydon'),
						path: ['test_answer_ids'],
					});
				}
			} else if (data?.type === HomeworkThemeCreationDto.TEXT) {
				if (!data?.description) {
					ctx.addIssue({
						code: 'custom',
						message: t('Majburiy maydon'),
						path: ['description'],
					});
				}
			}
		});
}

export type IStudentAnswerSchemaType = z.infer<
	ReturnType<typeof studentAnswerSchema>
>;
