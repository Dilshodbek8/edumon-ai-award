import type { TFunction } from 'i18next';
import { z } from 'zod';
import {
	CreateTestDtoTestType,
	UpdateTestQuestionDtoQuestionType,
	UpdateTestQuestionDtoDifficultyLevel,
} from '@esm-front/shared';

// ============================================================================
// DIFFICULTY LEVEL OPTIONS
// ============================================================================

export const getDifficultyLevelOptions = (t: TFunction) => [
	{
		value: UpdateTestQuestionDtoDifficultyLevel.VERY_EASY,
		label: t('Juda oson'),
	},
	{ value: UpdateTestQuestionDtoDifficultyLevel.EASY, label: t('Oson') },
	{ value: UpdateTestQuestionDtoDifficultyLevel.MEDIUM, label: t("O'rta") },
	{ value: UpdateTestQuestionDtoDifficultyLevel.HARD, label: t('Qiyin') },
	{
		value: UpdateTestQuestionDtoDifficultyLevel.VERY_HARD,
		label: t('Juda qiyin'),
	},
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const stripHtml = (html: string) => {
	return html
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;/g, ' ')
		.trim();
};

// ============================================================================
// GENERAL TEST QUESTION TYPES
// ============================================================================

export const GeneralQuestionType = {
	SINGLE_CHOICE: UpdateTestQuestionDtoQuestionType.SINGLE_CHOICE,
	MULTIPLE_CHOICE: UpdateTestQuestionDtoQuestionType.MULTIPLE_CHOICE,
	FILL_IN_BLANK: UpdateTestQuestionDtoQuestionType.FILL_IN_BLANK,
} as const;

export type GeneralQuestionTypeEnum =
	(typeof GeneralQuestionType)[keyof typeof GeneralQuestionType];

// ============================================================================
// GENERAL TEST SCHEMAS
// ============================================================================

// Schema for individual question
export const generalQuestionSchema = (t: TFunction) =>
	z
		.object({
			id: z.string().optional(), // For edit mode
			question_number: z.number().min(1),
			question_text: z
				.string({ required_error: t('Majburiy maydon') })
				.min(1, { message: t('Majburiy maydon') })
				.refine((text) => stripHtml(text) !== '', {
					message: t('Majburiy maydon'),
				}),
			question_type: z.nativeEnum(GeneralQuestionType),
			photo_id: z
				.custom<File>((value) => value instanceof File)
				.or(z.string())
				.nullable()
				.optional(),

			// Question config - structure varies by question type
			question_config: z
				.object({
					// For multiple choice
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
					minSelect: z.number().optional(),
					maxSelect: z.number().optional(),

					// For FILL_IN_BLANK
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
				})
				.optional(),

			// test_variants: for UI form state only, transformed to question_config.options on submit
			test_variants: z
				.array(
					z.object({
						id: z.string().optional(),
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
						question_id: z.string().optional(),
					}),
				)
				.optional(),

			points: z.number().min(0).default(1),
			difficulty_level: z.string().optional(),
			explanation: z.string().optional(),
			tags: z.array(z.string()).optional().default([]),
		})
		.superRefine((data, ctx) => {
			// For multiple choice questions: validate at least one correct answer is selected
			const isMultipleChoice =
				data.question_type === GeneralQuestionType.SINGLE_CHOICE ||
				data.question_type === GeneralQuestionType.MULTIPLE_CHOICE;

			if (isMultipleChoice && data.test_variants) {
				const hasCorrectAnswer = data.test_variants.some(
					(variant) => variant.is_correct === true,
				);

				if (!hasCorrectAnswer) {
					console.error(
						`❌ Validation Error: Multiple choice question #${data.question_number} has no correct answer selected`,
						{
							question_number: data.question_number,
							question_type: data.question_type,
							question_text: data.question_text,
							test_variants: data.test_variants,
						},
					);
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t("Kamida bitta to'g'ri javob belgilanishi kerak"),
						path: ['test_variants'],
					});
				}
			}
		});

// Main GENERAL Test Schema - questions directly on test, no sections
export function generalTestFormSchema(t: TFunction) {
	return z.object({
		name: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, { message: t('Majburiy maydon') }),

		course_id: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, { message: t('Majburiy maydon') })
			.nullable()
			.optional()
			.or(z.literal('')),

		test_folder_id: z
			.string({ required_error: t('Majburiy maydon') })
			.min(1, { message: t('Majburiy maydon') }),

		test_type: z.literal(CreateTestDtoTestType.GENERAL),

		// Public test visibility - if true, visible to all branches
		isPublic: z.boolean().default(false),

		// Difficulty level for all questions in this test
		difficulty_level: z
			.nativeEnum(UpdateTestQuestionDtoDifficultyLevel)
			.default(UpdateTestQuestionDtoDifficultyLevel.MEDIUM),

		// Direct questions array - each question has its own type
		questions: z.array(generalQuestionSchema(t)).min(1, {
			message: t("Kamida 1 ta savol bo'lishi kerak"),
		}),
	});
}

// Type exports
export type GeneralTestFormSchemaType = z.infer<
	ReturnType<typeof generalTestFormSchema>
>;
export type GeneralQuestionSchemaType = z.infer<
	ReturnType<typeof generalQuestionSchema>
>;
