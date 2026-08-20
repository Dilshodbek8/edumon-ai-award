import type { TFunction } from 'i18next';
import { z } from 'zod';
import {
	CreateTestQuestionDtoQuestionType,
	CreateTestDtoTestType,
} from '@esm-front/shared';

const stripHtml = (html: string) => {
	return html
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;/g, ' ')
		.trim();
};

export function testsFormSchema(t: TFunction) {
	return z.object({
		test_type: z
			.nativeEnum(CreateTestDtoTestType)
			.default(CreateTestDtoTestType.GENERAL)
			.optional(),
		course_id: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, {
				message: t('Majburiy maydon'),
			})
			.nullable()
			.optional()
			.or(z.literal('')),
		name: z.string({ required_error: t('Majburiy maydon') }).min(2, {
			message: t('Majburiy maydon'),
		}),
		questions: z.array(
			z
				.object({
					id: z.string().optional(), // Question ID for update operations
					name: z
						.string({ required_error: t('Majburiy maydon') })
						.min(2, {
							message: t('Majburiy maydon'),
						})
						.refine((name) => stripHtml(name) !== '', {
							message: t('Majburiy maydon'),
						}),
					photo_id: z
						.custom<File>((value) => value instanceof File)
						.or(z.string())
						.nullable()
						.optional(),
					question_type: z
						.nativeEnum(CreateTestQuestionDtoQuestionType)
						.default(CreateTestQuestionDtoQuestionType.SINGLE_CHOICE),
					points: z.number().optional().default(1),
					difficulty_level: z.string().optional(),
					explanation: z.string().optional(),
					tags: z.array(z.string()).optional().default([]),
					question_config: z
						.object({
							// For FILL_IN_BLANK (MultipleBlanksConfig)
							blanks: z
								.array(
									z.object({
										id: z.string(),
										position: z.number(),
										correctAnswers: z.array(z.string()),
										caseSensitive: z.boolean(),
									}),
								)
								.optional(),
							allowPartialCredit: z.boolean().optional(),
							// For SINGLE_CHOICE/MULTIPLE_CHOICE (ChoiceQuestionConfig)
							options: z
								.array(
									z.object({
										key: z.string(),
										text: z.string(),
										photo_id: z.string().nullable().optional(),
										isCorrect: z.boolean(),
									}),
								)
								.optional(),
						})
						.optional(),
					// test_variants: for UI form state only, transformed to question_config.options on submit
					test_variants: z
						.array(
							z.object({
								id: z.string().optional(), // Variant ID (generated in backend for edit mode)
								name: z
									.string({ required_error: t('Majburiy maydon') })
									.min(2, { message: t('Majburiy maydon') })
									.refine((name) => stripHtml(name) !== '', {
										message: t('Majburiy maydon'),
									}),
								photo_id: z
									.custom((value) => value instanceof File)
									.or(z.string())
									.nullable()
									.optional(),
								is_correct: z.boolean().optional(),
								photo_previewURL: z.string().optional(),
								question_id: z.string().optional(), // Reference to parent question
							}),
						)
						.optional(),
				})
				.superRefine((data, ctx) => {
					// Skip variant validation for FILL_IN_BLANK
					if (
						data.question_type === CreateTestQuestionDtoQuestionType.FILL_IN_BLANK
					) {
						// Validate question_config for FILL_IN_BLANK
						if (
							!data.question_config?.blanks ||
							data.question_config.blanks.length === 0
						) {
							ctx.addIssue({
								code: z.ZodIssueCode.custom,
								message: t("Kamida 1 ta bo'sh joy bo'lishi kerak"),
								path: ['question_config', 'blanks'],
							});
						}
						return;
					}

					// Validate test_variants for choice-based questions
					if (!data.test_variants || data.test_variants.length < 2) {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t(`Ushbu savolda kamida 2 ta variant bo'lishi kerak`),
							path: ['test_variants'],
						});
						return;
					}

					const correctIndexes = data.test_variants
						.map((v, i) => (v.is_correct ? i : -1))
						.filter((i) => i !== -1);

					if (correctIndexes.length !== 1) {
						correctIndexes.length === 0;
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t("Kamida 1 ta to'g'ri variant bo'lishi kerak"),
							path: ['test_variants', 0, 'is_correct'],
						});
						correctIndexes.forEach((i) => {
							ctx.addIssue({
								code: z.ZodIssueCode.custom,
								message: t("Faqat bitta to'g'ri variant bo'lishi kerak"),
								path: ['test_variants', i, 'is_correct'],
							});
						});
					}
				}),
		),
	});
}

export type TestsFormSchemaType = z.infer<ReturnType<typeof testsFormSchema>>;

export function aiModelSchema(t: TFunction) {
	return z.object({
		question: z.string({ required_error: t('Majburiy maydon') }),
		resource_id: z.string().optional(),
		from_page: z
			.number()
			.positive({
				message: t("Boshlanish sahifa manfiy raqam bo'lmasligi kerak"),
			})
			.default(1),
		to_page: z
			.number()
			.positive({
				message: t("Tugash sahifa manfiy raqam bo'lmasligi kerak"),
			})
			.default(2),
	});
}

export type aiModelSchemaType = z.infer<ReturnType<typeof aiModelSchema>>;
