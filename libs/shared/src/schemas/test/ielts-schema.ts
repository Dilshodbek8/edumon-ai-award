import type { TFunction } from 'i18next';
import { z } from 'zod';
import {
	CreateTestDtoTestType,
	UpdateTestQuestionDtoQuestionType,
	UpdateTestQuestionDtoDifficultyLevel,
} from '@esm-front/shared';

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const stripHtml = (html: string) => {
	return html
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;/g, ' ')
		.trim();
};

const hasContentOrImage = (html: string) => {
	// Check if there's text content after stripping HTML
	const textContent = stripHtml(html);
	if (textContent !== '') {
		return true;
	}

	// Check if there's an image tag
	const hasImage = /<img[^>]*>/i.test(html);
	return hasImage;
};

// ============================================================================
// IELTS QUESTION TYPES (All Skills)
// ============================================================================

// Reading Question Types
export const IELTSReadingQuestionType = {
	READING_MULTIPLE_CHOICE_SINGLE:
		UpdateTestQuestionDtoQuestionType.READING_MULTIPLE_CHOICE_SINGLE,
	READING_MULTIPLE_CHOICE_MULTI:
		UpdateTestQuestionDtoQuestionType.READING_MULTIPLE_CHOICE_MULTI,
	READING_TRUE_FALSE_NOT_GIVEN:
		UpdateTestQuestionDtoQuestionType.READING_TRUE_FALSE_NOT_GIVEN,
	READING_YES_NO_NOT_GIVEN:
		UpdateTestQuestionDtoQuestionType.READING_YES_NO_NOT_GIVEN,
	READING_SUMMARY_COMPLETION:
		UpdateTestQuestionDtoQuestionType.READING_SUMMARY_COMPLETION,
	READING_NOTE_COMPLETION:
		UpdateTestQuestionDtoQuestionType.READING_NOTE_COMPLETION,
	READING_MATCHING_INFORMATION:
		UpdateTestQuestionDtoQuestionType.READING_MATCHING_INFORMATION,
	READING_MATCHING_FEATURES:
		UpdateTestQuestionDtoQuestionType.READING_MATCHING_FEATURES,
	READING_TABLE_COMPLETION:
		UpdateTestQuestionDtoQuestionType.READING_TABLE_COMPLETION,
	READING_MATCHING_HEADINGS:
		UpdateTestQuestionDtoQuestionType.READING_MATCHING_HEADINGS,
	READING_SENTENCE_COMPLETION:
		UpdateTestQuestionDtoQuestionType.READING_SENTENCE_COMPLETION,
	READING_MATCHING_SENTENCE_ENDINGS:
		UpdateTestQuestionDtoQuestionType.READING_MATCHING_SENTENCE_ENDINGS,
	READING_FLOW_CHART_COMPLETION:
		UpdateTestQuestionDtoQuestionType.READING_FLOW_CHART_COMPLETION,
	READING_DIAGRAM_LABEL_COMPLETION:
		UpdateTestQuestionDtoQuestionType.READING_DIAGRAM_LABEL_COMPLETION,
	READING_SHORT_ANSWER: UpdateTestQuestionDtoQuestionType.READING_SHORT_ANSWER,
} as const;

// Listening Question Types (Shared patterns with Reading)
export const IELTSListeningQuestionType = {
	LISTENING_MULTIPLE_CHOICE_SINGLE:
		UpdateTestQuestionDtoQuestionType.LISTENING_MULTIPLE_CHOICE_SINGLE,
	LISTENING_MULTIPLE_CHOICE_MULTI:
		UpdateTestQuestionDtoQuestionType.LISTENING_MULTIPLE_CHOICE_MULTI,
	LISTENING_MATCHING: UpdateTestQuestionDtoQuestionType.LISTENING_MATCHING,
	LISTENING_PLAN_LABELLING:
		UpdateTestQuestionDtoQuestionType.LISTENING_PLAN_LABELLING,
	LISTENING_MAP_LABELLING:
		UpdateTestQuestionDtoQuestionType.LISTENING_MAP_LABELLING,
	LISTENING_DIAGRAM_LABELLING:
		UpdateTestQuestionDtoQuestionType.LISTENING_DIAGRAM_LABELLING,
	LISTENING_FORM_COMPLETION:
		UpdateTestQuestionDtoQuestionType.LISTENING_FORM_COMPLETION,
	LISTENING_NOTE_COMPLETION:
		UpdateTestQuestionDtoQuestionType.LISTENING_NOTE_COMPLETION,
	LISTENING_TABLE_COMPLETION:
		UpdateTestQuestionDtoQuestionType.LISTENING_TABLE_COMPLETION,
	LISTENING_FLOW_CHART_COMPLETION:
		UpdateTestQuestionDtoQuestionType.LISTENING_FLOW_CHART_COMPLETION,
	LISTENING_SUMMARY_COMPLETION:
		UpdateTestQuestionDtoQuestionType.LISTENING_SUMMARY_COMPLETION,
	LISTENING_SENTENCE_COMPLETION:
		UpdateTestQuestionDtoQuestionType.LISTENING_SENTENCE_COMPLETION,
	LISTENING_SHORT_ANSWER:
		UpdateTestQuestionDtoQuestionType.LISTENING_SHORT_ANSWER,
} as const;

// Writing Question Types (Academic only for now)
export const IELTSWritingQuestionType = {
	// Academic Task 1 (7 types - visual data description)
	WRITING_ACADEMIC_TASK1_LINE_GRAPH:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK1_LINE_GRAPH,
	WRITING_ACADEMIC_TASK1_BAR_CHART:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK1_BAR_CHART,
	WRITING_ACADEMIC_TASK1_PIE_CHART:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK1_PIE_CHART,
	WRITING_ACADEMIC_TASK1_TABLE:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK1_TABLE,
	WRITING_ACADEMIC_TASK1_MAP:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK1_MAP,
	WRITING_ACADEMIC_TASK1_PROCESS:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK1_PROCESS,
	WRITING_ACADEMIC_TASK1_MIXED:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK1_MIXED,
	// Academic Task 2 (5 types - essay writing)
	WRITING_ACADEMIC_TASK2_OPINION:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK2_OPINION,
	WRITING_ACADEMIC_TASK2_DISCUSSION:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK2_DISCUSSION,
	WRITING_ACADEMIC_TASK2_PROBLEM_SOLUTION:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK2_PROBLEM_SOLUTION,
	WRITING_ACADEMIC_TASK2_ADVANTAGES:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK2_ADVANTAGES,
	WRITING_ACADEMIC_TASK2_MIXED:
		UpdateTestQuestionDtoQuestionType.WRITING_ACADEMIC_TASK2_MIXED,
} as const;

// Speaking Question Types (3 parts)
export const IELTSSpeakingQuestionType = {
	// Part 1: Interview (4-5 minutes) - personal questions about familiar topics
	SPEAKING_PART1_INTERVIEW:
		UpdateTestQuestionDtoQuestionType.SPEAKING_PART1_INTERVIEW,
	// Part 2: Long Turn / Cue Card (1-2 min prep + 1-2 min speaking)
	SPEAKING_PART2_LONG_TURN:
		UpdateTestQuestionDtoQuestionType.SPEAKING_PART2_LONG_TURN,
	// Part 3: Discussion (4-5 minutes) - deeper discussion related to Part 2 topic
	SPEAKING_PART3_DISCUSSION:
		UpdateTestQuestionDtoQuestionType.SPEAKING_PART3_DISCUSSION,
} as const;

// Combined IELTS Question Types for shared validation
export const IELTSQuestionType = {
	...IELTSReadingQuestionType,
	...IELTSListeningQuestionType,
	...IELTSWritingQuestionType,
	...IELTSSpeakingQuestionType,
} as const;

export type IELTSReadingQuestionTypeEnum =
	(typeof IELTSReadingQuestionType)[keyof typeof IELTSReadingQuestionType];

export type IELTSListeningQuestionTypeEnum =
	(typeof IELTSListeningQuestionType)[keyof typeof IELTSListeningQuestionType];

export type IELTSWritingQuestionTypeEnum =
	(typeof IELTSWritingQuestionType)[keyof typeof IELTSWritingQuestionType];

export type IELTSSpeakingQuestionTypeEnum =
	(typeof IELTSSpeakingQuestionType)[keyof typeof IELTSSpeakingQuestionType];

export type IELTSQuestionTypeEnum =
	(typeof IELTSQuestionType)[keyof typeof IELTSQuestionType];

// ============================================================================
// IELTS QUESTION SCHEMAS
// ============================================================================

// Schema for individual IELTS question (works for all skills)
export const ieltsQuestionSchema = (t: TFunction) =>
	z
		.object({
			id: z.string().optional(), // For edit mode
			question_number: z.number().min(1),
			// For SUMMARY_COMPLETION: question_text is optional (summary is at group level)
			// For other types: question_text is required
			question_text: z.string().optional(),
			question_type: z.nativeEnum(IELTSQuestionType),
			photo_id: z
				.custom<File>((value) => value instanceof File)
				.or(z.string())
				.nullable()
				.optional(),

			// Linked question ID for shared options (e.g., Q21 links to Q20)
			linked_question_id: z.string().optional().nullable(),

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

					// For TRUE/FALSE/NOT GIVEN, YES/NO/NOT GIVEN
					correctAnswer: z.string().optional(),

					// For FILL_IN_BLANK - multiple blanks with answers per question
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

					// For SUMMARY_COMPLETION - each question IS one blank
					// correctAnswers: array of acceptable answers for this blank
					// caseSensitive: whether to match case
					correctAnswers: z.array(z.string()).optional(),
					caseSensitive: z.boolean().optional(),

					// For WRITING questions - essay configuration
					minWords: z.number().optional(),
					maxWords: z.number().optional(),
					timeLimit: z.number().optional(),
					taskType: z.string().optional(),
					sampleAnswer: z.string().optional(),
					usefulVocabulary: z.string().optional(), // For Writing questions - vocabulary tips

					// For SPEAKING questions - Part 2 specific
					prepTime: z.number().optional(), // Preparation time in minutes (Part 2)
					speakingTime: z.number().optional(), // Speaking time in minutes (Part 2)
					// Note: usefulVocabulary moved to test-level config.speakingTips for Speaking tests

					// Grading criteria - for Writing questions only
					gradingCriteria: z
						.object({
							taskAchievement: z.number().min(0).max(9).optional(),
							coherenceCohesion: z.number().min(0).max(9).optional(),
							lexicalResource: z.number().min(0).max(9).optional(),
							grammaticalRange: z.number().min(0).max(9).optional(),
						})
						.optional(),
				})
				.optional(),

			// test_variants: for UI form state only, transformed to question_config.options on submit
			// Only used for multiple choice questions
			test_variants: z
				.array(
					z.object({
						id: z.string().optional(),
						name: z.string().optional(), // Made optional, validated in superRefine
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
			explanation: z.string().optional(),
			from_passage: z.string().optional(),
		})
		.superRefine((data, ctx) => {
			// Skip validation for linked questions - they inherit from parent
			const isLinkedQuestion = !!data.linked_question_id;

			if (isLinkedQuestion) {
				// Linked questions don't need their own text or variants
				return;
			}

			// Check question type patterns (works for Reading, Listening, Writing, and Speaking)
			const questionTypeStr = data.question_type as string;

			// Writing questions have different validation - no correctAnswers needed
			const isWritingQuestion = questionTypeStr.startsWith('WRITING_');
			// Speaking questions have different validation - no correctAnswers needed (examiner graded)
			const isSpeakingQuestion = questionTypeStr.startsWith('SPEAKING_');

			// For Writing questions: question_text is OPTIONAL (task description is in section.content)
			// Writing questions don't need correctAnswers - they're essay-based
			if (isWritingQuestion) {
				return;
			}

			// For Speaking questions: question_text is REQUIRED (the question/prompt)
			// Speaking questions don't need correctAnswers - they're examiner graded
			if (isSpeakingQuestion) {
				// Validate that question_text exists for Speaking questions
				if (!data.question_text || stripHtml(data.question_text) === '') {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Majburiy maydon'),
						path: ['question_text'],
					});
				}
				return;
			}

			const isSummaryCompletion = questionTypeStr.includes('SUMMARY_COMPLETION');
			const isNoteCompletion = questionTypeStr.includes('NOTE_COMPLETION');
			const isMatchingInformation = questionTypeStr.includes(
				'MATCHING_INFORMATION',
			);
			const isMatchingFeatures = questionTypeStr.includes('MATCHING_FEATURES');
			const isTableCompletion = questionTypeStr.includes('TABLE_COMPLETION');
			const isFormCompletion = questionTypeStr.includes('FORM_COMPLETION');
			const isMatchingHeadings = questionTypeStr.includes('MATCHING_HEADINGS');
			const isSentenceCompletion = questionTypeStr.includes('SENTENCE_COMPLETION');
			const isMatchingSentenceEndings = questionTypeStr.includes(
				'MATCHING_SENTENCE_ENDINGS',
			);
			const isFlowChartCompletion = questionTypeStr.includes(
				'FLOW_CHART_COMPLETION',
			);
			const isDiagramLabelling =
				questionTypeStr.includes('DIAGRAM_LABELLING') ||
				questionTypeStr.includes('PLAN_LABELLING') ||
				questionTypeStr.includes('MAP_LABELLING');

			// For SUMMARY_COMPLETION, NOTE_COMPLETION, TABLE_COMPLETION, FORM_COMPLETION, FLOW_CHART_COMPLETION, SENTENCE_COMPLETION, DIAGRAM/PLAN/MAP_LABELLING & MATCHING_FEATURES: question_text is optional (text is at group level)
			// For MATCHING_INFORMATION, MATCHING_HEADINGS, MATCHING_SENTENCE_ENDINGS: question_text is REQUIRED
			if (
				!isSummaryCompletion &&
				!isNoteCompletion &&
				!isTableCompletion &&
				!isFormCompletion &&
				!isFlowChartCompletion &&
				!isSentenceCompletion &&
				!isDiagramLabelling &&
				!isMatchingFeatures
			) {
				if (!data.question_text || stripHtml(data.question_text) === '') {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Majburiy maydon'),
						path: ['question_text'],
					});
				}
			}

			// For SUMMARY_COMPLETION, NOTE_COMPLETION, TABLE_COMPLETION, FORM_COMPLETION, FLOW_CHART_COMPLETION, SENTENCE_COMPLETION & DIAGRAM_LABELLING: each question IS one blank, must have at least one non-empty answer
			if (
				isSummaryCompletion ||
				isNoteCompletion ||
				isTableCompletion ||
				isFormCompletion ||
				isFlowChartCompletion ||
				isSentenceCompletion ||
				isDiagramLabelling
			) {
				const correctAnswers = data.question_config?.correctAnswers;
				const hasValidAnswers =
					correctAnswers &&
					correctAnswers.length > 0 &&
					correctAnswers.some((answer) => answer.trim() !== '');

				if (!hasValidAnswers) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t("Kamida bitta to'g'ri javob kiritilishi kerak"),
						path: ['question_config', 'correctAnswers'],
					});
				}
			}

			// For TRUE/FALSE/NOT GIVEN and YES/NO/NOT GIVEN: must have correctAnswer
			const isTrueFalseNotGiven = questionTypeStr.includes('TRUE_FALSE_NOT_GIVEN');
			const isYesNoNotGiven = questionTypeStr.includes('YES_NO_NOT_GIVEN');

			if (isTrueFalseNotGiven || isYesNoNotGiven) {
				if (!data.question_config?.correctAnswer) {
					const questionTypeName = isTrueFalseNotGiven
						? 'TRUE/FALSE/NOT GIVEN'
						: 'YES/NO/NOT GIVEN';
					console.error(
						`❌ Validation Error: ${questionTypeName} question #${data.question_number} is missing correct answer`,
						{
							question_number: data.question_number,
							question_type: data.question_type,
							question_text: data.question_text,
							question_config: data.question_config,
						},
					);
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t("To'g'ri javobni tanlang"),
						path: ['question_config', 'correctAnswer'],
					});
				}
			}

			// For MATCHING_INFORMATION, MATCHING_FEATURES, MATCHING_HEADINGS & MATCHING_SENTENCE_ENDINGS: must have correctAnswer (option key like "A", "B" or "i", "ii")
			if (
				isMatchingInformation ||
				isMatchingFeatures ||
				isMatchingHeadings ||
				isMatchingSentenceEndings
			) {
				if (!data.question_config?.correctAnswer) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t("To'g'ri javobni tanlang"),
						path: ['question_config', 'correctAnswer'],
					});
				}
			}

			// For multiple choice questions: validate test_variants
			const isMultipleChoice =
				questionTypeStr.includes('MULTIPLE_CHOICE_SINGLE') ||
				questionTypeStr.includes('MULTIPLE_CHOICE_MULTI');

			if (isMultipleChoice && data.test_variants) {
				// Check if variant names are not empty
				data.test_variants.forEach((variant, index) => {
					if (!variant.name || stripHtml(variant.name) === '') {
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t('Majburiy maydon'),
							path: ['test_variants', index, 'name'],
						});
					}
				});

				// Check if at least one variant is marked as correct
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

// Schema for IELTS Question Group (works for all skills)
export const ieltsQuestionGroupSchema = (t: TFunction) =>
	z
		.object({
			id: z.string().optional(),
			question_type: z.nativeEnum(IELTSQuestionType),
			question_number_start: z.number().min(1),
			question_number_end: z.number().min(1),

			instruction: z
				.string({ required_error: t('Majburiy maydon') })
				.min(10, {
					message: t("Ko'rsatma kamida 10 ta belgidan iborat bo'lishi kerak"),
				})
				.refine((text) => stripHtml(text) !== '', {
					message: t('Majburiy maydon'),
				}),

			// For SUMMARY_COMPLETION: contains the summary text with blanks (______)
			question_text: z.string().nullable().optional(),
			context: z.string().optional(),
			// shared_options: array of {optionKey, optionText} for matching/labelling questions
			// Backend may return {} (empty object) when unused — coerce to []
			shared_options: z.preprocess(
				(val) => (Array.isArray(val) ? val : []),
				z.array(z.object({ optionKey: z.string(), optionText: z.string() }).passthrough()),
			).optional(),

			points: z.number().min(0).default(1),
			order_number: z.number().min(1).default(1),
			explanation: z.string().optional(),
			from_passage: z.string().optional(),

			questions: z.array(ieltsQuestionSchema(t)).min(1, {
				message: t("Kamida 1 ta savol bo'lishi kerak"),
			}),
		})
		.superRefine((data, ctx) => {
			// Validate that question_number_end >= question_number_start
			if (data.question_number_end < data.question_number_start) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t(
						"Tugash savol raqami boshlanish savol raqamidan katta bo'lishi kerak",
					),
					path: ['question_number_end'],
				});
			}

			// Validate that questions count matches the range
			const expectedCount =
				data.question_number_end - data.question_number_start + 1;
			if (data.questions.length !== expectedCount) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: t(
						`Savollar soni (${data.questions.length}) belgilangan oraliqqa (${expectedCount}) mos emas`,
					),
					path: ['questions'],
				});
			}

			// For SUMMARY_COMPLETION, NOTE_COMPLETION, TABLE_COMPLETION & FORM_COMPLETION: question_text is required (contains the text with blanks)
			const questionTypeStr = data.question_type as string;
			if (
				questionTypeStr.includes('SUMMARY_COMPLETION') ||
				questionTypeStr.includes('NOTE_COMPLETION') ||
				questionTypeStr.includes('TABLE_COMPLETION') ||
				questionTypeStr.includes('FORM_COMPLETION')
			) {
				if (!data.question_text || stripHtml(data.question_text) === '') {
					let message = 'Majburiy maydon';
					if (questionTypeStr.includes('SUMMARY_COMPLETION')) {
						message = 'Summary matni kiritilishi kerak';
					} else if (questionTypeStr.includes('NOTE_COMPLETION')) {
						message = 'Notes matni kiritilishi kerak';
					} else if (questionTypeStr.includes('TABLE_COMPLETION')) {
						message = 'Jadval matni kiritilishi kerak';
					} else if (questionTypeStr.includes('FORM_COMPLETION')) {
						message = 'Form matni kiritilishi kerak';
					}
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t(message),
						path: ['question_text'],
					});
				}
			}

			// For FLOW_CHART_COMPLETION: shared_options (flow chart stages A, B, C...) is required
			if (questionTypeStr.includes('FLOW_CHART_COMPLETION')) {
				if (!data.shared_options || data.shared_options.length < 2) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Kamida 2 ta bosqich kiritilishi kerak'),
						path: ['shared_options'],
					});
				}
			}

			// For MATCHING_INFORMATION: question_text is optional, shared_options (paragraph labels) is required
			if (questionTypeStr.includes('MATCHING_INFORMATION')) {
				if (!data.shared_options || data.shared_options.length < 2) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Kamida 2 ta variant kiritilishi kerak'),
						path: ['shared_options'],
					});
				}
			}

			// For MATCHING_FEATURES: question_text (statements with blanks) is required, shared_options (people/features) is required
			if (questionTypeStr.includes('MATCHING_FEATURES')) {
				if (!data.question_text || stripHtml(data.question_text) === '') {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Savollar matni kiritilishi kerak'),
						path: ['question_text'],
					});
				}

				if (!data.shared_options || data.shared_options.length < 2) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Kamida 2 ta variant kiritilishi kerak'),
						path: ['shared_options'],
					});
				}
			}

			// For MATCHING_HEADINGS: shared_options (list of headings i, ii, iii...) is required
			if (questionTypeStr.includes('MATCHING_HEADINGS')) {
				if (!data.shared_options || data.shared_options.length < 2) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Kamida 2 ta sarlavha kiritilishi kerak'),
						path: ['shared_options'],
					});
				}
			}

			// For MATCHING_SENTENCE_ENDINGS: shared_options (list of sentence endings A, B, C...) is required
			if (questionTypeStr.includes('MATCHING_SENTENCE_ENDINGS')) {
				if (!data.shared_options || data.shared_options.length < 2) {
					ctx.addIssue({
						code: z.ZodIssueCode.custom,
						message: t('Kamida 2 ta gap tugallanishi kiritilishi kerak'),
						path: ['shared_options'],
					});
				}
			}
		});

// Schema for IELTS Section (Part 1, 2, or 3) - works for all skills
export const ieltsSectionSchema = (
	t: TFunction,
	skillType: 'READING' | 'LISTENING' | 'WRITING' | 'SPEAKING',
) =>
	z.object({
		id: z.string().optional(),
		title: z
			.string({ required_error: t('Majburiy maydon') })
			.min(2, { message: t('Majburiy maydon') }),
		part_number: z.number().min(1).max(4), // max 4 for Listening
		skill_type: z.literal(skillType).default(skillType),

		// Passage content (rich text) - required for Reading/Listening, optional for Writing/Speaking
		content:
			skillType === 'WRITING' || skillType === 'SPEAKING'
				? z.string().optional().default('')
				: z
						.string({ required_error: t('Majburiy maydon') })
						.min(1, {
							message: t('Majburiy maydon'),
						})
						.refine((text) => hasContentOrImage(text), {
							message: t('Matn yoki rasm kiritilishi kerak'),
						}),

		// Audio file is now at test level for LISTENING, kept here for backward compatibility
		// This field is no longer used for new LISTENING tests
		audio_file_id: z
			.union([
				z.string(),
				z.object({
					id: z.string(),
					original_name: z.string(),
					url: z.string(),
					mime_type: z.string(),
					size: z.number(),
					org_id: z.string().nullable().optional(),
					created_at: z.date().or(z.string()),
					updated_at: z.date().or(z.string()),
				}),
			])
			.optional(),

		time_limit_minutes: z.number().min(1).max(60).default(20),
		difficulty: z
			.nativeEnum(UpdateTestQuestionDtoDifficultyLevel)
			.default(UpdateTestQuestionDtoDifficultyLevel.MEDIUM),
		total_questions: z.number().min(1).optional(),

		question_groups: z.array(ieltsQuestionGroupSchema(t)).min(1, {
			message: t("Kamida 1 ta savol guruhi bo'lishi kerak"),
		}),
	});

// Main IELTS Test Schema Factory - works for all skills
export function ieltsTestFormSchema(
	t: TFunction,
	skillType: 'READING' | 'LISTENING' | 'WRITING' | 'SPEAKING' = 'READING',
) {
	// Max parts: Listening=4, Reading=3, Speaking=3, Writing=2
	const maxParts =
		skillType === 'LISTENING'
			? 4
			: skillType === 'READING' || skillType === 'SPEAKING'
				? 3
				: 2;
	// Default time: Reading=60, Listening=40, Writing=60, Speaking=14
	const defaultTime =
		skillType === 'READING'
			? 60
			: skillType === 'LISTENING'
				? 40
				: skillType === 'SPEAKING'
					? 14
					: 60;

	return z
		.object({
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

			test_type: z.literal(CreateTestDtoTestType.IELTS_ACADEMIC),

			// Public test visibility - if true, visible to all branches
			isPublic: z.boolean().default(false),

			// Optional: total_parts and total_time are calculated from sections
			total_parts: z.number().min(1).max(maxParts).optional(),
			total_time: z.number().min(1).max(180).optional(),

			// Audio file for IELTS Listening (test-level, not section-level)
			audio_file_id:
				skillType === 'LISTENING'
					? z.union([
							z
								.string({ required_error: t('Audio fayl majburiy') })
								.min(1, { message: t('Audio fayl yuklang') }),
							z.object({
								id: z.string(),
								original_name: z.string(),
								url: z.string(),
								mime_type: z.string(),
								size: z.number(),
								org_id: z.string().nullable().optional(),
								created_at: z.date().or(z.string()),
								updated_at: z.date().or(z.string()),
							}),
						])
					: z
							.union([
								z.string(),
								z.object({
									id: z.string(),
									original_name: z.string(),
									url: z.string(),
									mime_type: z.string(),
									size: z.number(),
									org_id: z.string().nullable().optional(),
									created_at: z.date().or(z.string()),
									updated_at: z.date().or(z.string()),
								}),
							])
							.optional(),

			// Optional test configuration
			config: z
				.object({
					allowReview: z.boolean().optional(),
					showTimer: z.boolean().optional(),
					shuffleSections: z.boolean().optional(),
					passingScore: z.number().optional(),
					// Speaking test tips (test-level, shared across all speaking parts)
					speakingTips: z
						.object({
							usefulVocabulary: z.string().optional(),
							tips: z.string().optional(),
							commonMistakes: z.string().optional(),
						})
						.optional(),
				})
				.optional(),

			sections: z
				.array(ieltsSectionSchema(t, skillType))
				.min(1, {
					message: t("Kamida 1 ta bo'lim (Part) bo'lishi kerak"),
				})
				.max(maxParts, {
					message: t(`Maksimal ${maxParts} ta bo'lim (Part) bo'lishi mumkin`),
				}),
		})
		.superRefine((data, ctx) => {
			// Validate that question numbers don't overlap across all sections
			const questionRanges: Array<{
				start: number;
				end: number;
				sectionIndex: number;
				groupIndex: number;
			}> = [];

			data.sections.forEach((section: any, sectionIndex: number) => {
				section.question_groups.forEach((group: any, groupIndex: number) => {
					questionRanges.push({
						start: group.question_number_start,
						end: group.question_number_end,
						sectionIndex,
						groupIndex,
					});
				});
			});

			// Check for overlapping ranges
			for (let i = 0; i < questionRanges.length; i++) {
				for (let j = i + 1; j < questionRanges.length; j++) {
					const range1 = questionRanges[i];
					const range2 = questionRanges[j];

					// Check if ranges overlap
					const overlaps =
						(range1.start <= range2.end && range1.end >= range2.start) ||
						(range2.start <= range1.end && range2.end >= range1.start);

					if (overlaps) {
						// Add error to the second range
						ctx.addIssue({
							code: z.ZodIssueCode.custom,
							message: t(
								`Savol raqamlari takrorlanmoqda: ${range1.start}-${range1.end} va ${range2.start}-${range2.end}. Har bir savol raqami yagona bo'lishi kerak.`,
							),
							path: [
								'sections',
								range2.sectionIndex,
								'question_groups',
								range2.groupIndex,
								'question_number_start',
							],
						});
					}
				}
			}
		});
}

// Backward compatibility: Reading-specific schema
export const ieltsReadingTestFormSchema = (t: TFunction) =>
	ieltsTestFormSchema(t, 'READING');

// Type exports
export type IELTSTestFormSchemaType = z.infer<
	ReturnType<typeof ieltsTestFormSchema>
>;
export type IELTSSectionSchemaType = z.infer<
	ReturnType<typeof ieltsSectionSchema>
>;
export type IELTSQuestionGroupSchemaType = z.infer<
	ReturnType<typeof ieltsQuestionGroupSchema>
>;
export type IELTSQuestionSchemaType = z.infer<
	ReturnType<typeof ieltsQuestionSchema>
>;

// Backward compatibility types
export type IELTSReadingTestFormSchemaType = IELTSTestFormSchemaType;
export type IELTSReadingSectionSchemaType = IELTSSectionSchemaType;
export type IELTSReadingQuestionSchemaType = IELTSQuestionSchemaType;
