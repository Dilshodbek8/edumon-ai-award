import { CourseTypeEnum } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const courseFormSchema = (t: TFunction, isBusinessOwner: boolean) => {
	return z
		.object({
			course_type: z.nativeEnum(CourseTypeEnum, {
				required_error: t('Kurs turi majburiy'),
			}),

			code: z.string({ required_error: t('Kurs kodi majburiy') }).min(2, {
				message: t('Kurs kodi minimal 2ta belgi'),
			}),

			subject_id: z.string({ required_error: t('Majburiy maydon') }),

			name: z
				.string({ required_error: t('Kurs nomi majburiy') })
				.min(2, {
					message: t('Kurs nomi minimal 2ta belgi'),
				})
				.refine((name) => name.trim() !== '', {
					message: t("Kurs nomi bo'sh maydon bo'lishi mumkin emas"),
				}),

			lesson_duration: z
				.number({
					required_error: t('Dars vaqti majburiy'),
				})
				.min(20, {
					message: t('Dars vaqti kamida 20 min dan iborat boʻlishi kerak.'),
				})
				.max(16 * 60, {
					message: t('Dars vaqti 16 soatdan iborat oshmasligi kerak.'),
				}),
			course_duration: z
				.number({
					required_error: t('Kurs davomiyligi majburiy'),
				})
				.max(64, {
					message: t('Kurs davomiyligi 64 oydan oshmasligi kerak.'),
				})
				.min(1, {
					message: t('Kurs davomiyligi kamida 1 oy boʻlishi kerak.'),
				}),
			description: z.string().optional(),
			branches: z
				.array(z.string().min(2, { message: t('Majburiy maydon') }))
				.optional(),
			level_major_course: z.boolean().default(false).optional(),
			main_course_id: z.string().optional(),
			logo: z
				.custom<File>((v) => v instanceof File, {
					message: t('Majburiy maydon'),
				})
				.or(
					z.string({
						required_error: t('Majburiy maydon'),
					}),
				)
				.nullable()
				.optional(),
			cost: z
				.number({
					required_error: t('Kurs narxi majburiy'),
				})
				.min(1, { message: t("Kurs narxi 1 dan katta bo'lishi kerak") })
				.positive({ message: t("Kurs narxi manfiy bo'lishi mumkin emas") }),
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
};

export type courseFormSchemaType = z.infer<ReturnType<typeof courseFormSchema>>;
