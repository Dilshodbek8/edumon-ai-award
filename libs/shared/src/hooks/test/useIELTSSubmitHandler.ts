import {
	CreateTestDtoTestType,
	CreateTestSectionDtoSkillType,
	handleApiError,
	useTestControllerCreate,
	useTestControllerUpdate,
} from '@esm-front/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import type { IELTSReadingTestFormSchemaType } from '../../schemas/test/ielts-schema';
import { useTestContext } from './test-context';

export function useIELTSSubmitHandler() {
	const [testId] = useQueryState('testId', parseAsString);
	const { userData, creatorType } = useTestContext();
	const { t } = useTranslation();
	const queryClient = useQueryClient();

	const buildPayload = (data: IELTSReadingTestFormSchemaType) => {
		// Transform sections structure for backend
		const sections = data.sections?.map((section) => {
			// Extract audio_file_id: if it's an object (file info), get the id; otherwise use as is
			const audioFileId =
				typeof section.audio_file_id === 'object' && section.audio_file_id !== null
					? section.audio_file_id.id
					: typeof section.audio_file_id === 'string'
						? section.audio_file_id
						: undefined;

			return {
				...(section.id && { id: section.id }), // Include section ID if editing
				title: section.title,
				part_number: section.part_number,
				skill_type: section.skill_type || CreateTestSectionDtoSkillType.READING, // Use section's skill_type
				content: section.content,
				audio_file_id: audioFileId || undefined, // Extract ID from file object or use string ID
				time_limit_minutes: section.time_limit_minutes,
				difficulty: section.difficulty,
				question_groups: section.question_groups?.map((group) => {
					// For DIAGRAM/PLAN/MAP_LABELLING: don't include shared_options (diagram data is in question_text HTML)
					const isDiagramLabelling =
						(group.question_type as string)?.includes('DIAGRAM_LABELLING') ||
						(group.question_type as string)?.includes('PLAN_LABELLING') ||
						(group.question_type as string)?.includes('MAP_LABELLING');

					return {
						...(group.id && { id: group.id }), // Include group ID if editing
						question_type: group.question_type,
						instruction: group.instruction,
						question_text: group.question_text || undefined, // For SUMMARY_COMPLETION: contains summary with blanks
						question_number_start: group.question_number_start,
						question_number_end: group.question_number_end,
						points: group.points || 1,
						order_number: group.order_number || 1,
						...(isDiagramLabelling
							? {}
							: {
									shared_options: Array.isArray(group.shared_options)
										? group.shared_options
										: [],
								}),
						questions: group.questions?.map((question) => {
							// Build question_config based on question type
							let question_config = question.question_config || {};

							// For multiple choice questions: Transform test_variants to options
							if (question.test_variants && question.test_variants.length > 0) {
								question_config = {
									options: question.test_variants.map((variant, index) => ({
										key: String.fromCharCode(65 + index), // A, B, C, D...
										text: variant.name || '',
										photo_id: variant.photo_id as string | undefined,
										isCorrect: variant.is_correct || false,
									})),
								};
							}

							// Handle linked_question_id: real UUIDs pass through, temp IDs converted to linked_question_number
							const linkedQuestionId = question.linked_question_id;
							const isValidLinkedId =
								linkedQuestionId && !linkedQuestionId.startsWith('temp-');
							// Extract question number from temp ID (e.g., "temp-19" → 19)
							const linkedQuestionNumber =
								linkedQuestionId && linkedQuestionId.startsWith('temp-')
									? parseInt(linkedQuestionId.replace('temp-', ''), 10)
									: undefined;

							// Check if question has valid UUID (not temp ID) AND parent group exists
							// If group is new (no ID), all questions should be treated as new too
							const hasValidId =
								group.id && question.id && !question.id.startsWith('temp-');

							return {
								...(hasValidId && { id: question.id }), // Include question ID only if group exists and question has valid UUID
								question_number: question.question_number,
								question_text: question.question_text || '',
								question_type: question.question_type,
								points: question.points || 1,
								difficulty_level: section.difficulty, // Use section's difficulty level
								tags: [], // Empty tags array for IELTS questions
								explanation: question.explanation || '',
								from_passage: question.from_passage || '',
								photo_id: question.photo_id as string | undefined,
								question_config,
								linked_question_id: isValidLinkedId ? linkedQuestionId : undefined,
								// Send question number for backend to resolve after creating questions
								...(linkedQuestionNumber && {
									linked_question_number: linkedQuestionNumber,
								}),
							};
						}),
					};
				}),
			};
		});

		// Extract test-level audio_file_id (for LISTENING tests)
		const testAudioFileId =
			typeof data.audio_file_id === 'object' && data.audio_file_id !== null
				? data.audio_file_id.id
				: typeof data.audio_file_id === 'string'
					? data.audio_file_id
					: undefined;

		// Build config object (for test-level settings like speakingTips)
		const config = data.config
			? {
					...(data.config.allowReview !== undefined && {
						allowReview: data.config.allowReview,
					}),
					...(data.config.showTimer !== undefined && {
						showTimer: data.config.showTimer,
					}),
					...(data.config.shuffleSections !== undefined && {
						shuffleSections: data.config.shuffleSections,
					}),
					...(data.config.passingScore !== undefined && {
						passingScore: data.config.passingScore,
					}),
					// Speaking test tips (test-level, shared across all speaking parts)
					...(data.config.speakingTips && {
						speakingTips: {
							...(data.config.speakingTips.usefulVocabulary && {
								usefulVocabulary: data.config.speakingTips.usefulVocabulary,
							}),
							...(data.config.speakingTips.tips && {
								tips: data.config.speakingTips.tips,
							}),
							...(data.config.speakingTips.commonMistakes && {
								commonMistakes: data.config.speakingTips.commonMistakes,
							}),
						},
					}),
				}
			: undefined;

		// Only include config if it has any properties
		const hasConfig = config && Object.keys(config).length > 0;

		const payload = {
			...(creatorType === 'CLIENT' && {
				branch_id: userData?.active_branch_id as string,
			}),
			course_id: data.course_id as string,
			name: data.name,
			test_type: CreateTestDtoTestType.IELTS_ACADEMIC,
			isPublic: data.isPublic ?? false,
			creator_type: creatorType,
			test_folder_id: data.test_folder_id || undefined,
			total_parts: data.total_parts || 3,
			total_time: data.total_time || 60,
			audio_file_id: testAudioFileId || undefined, // Test-level audio for LISTENING
			...(hasConfig && { config }), // Include config if it has properties
			sections, // Send sections directly, not in config
			questions: [], // Empty array for IELTS tests (questions are in sections)
		};

		return payload;
	};

	const { mutateAsync: createTest, isPending: isCreating } =
		useTestControllerCreate({
			mutation: {
				onSuccess: (response) => {
					toast.success(t('IELTS test muvaffaqiyatli yaratildi'));
					// Update URL to include the new test ID, staying on the same page
					if (response?.id) {
						// Add testId query param to current URL (replace to avoid back button issues)
						window.history.replaceState({}, '', `?testId=${response.id}`);
						// Invalidate to refetch with new IDs
						queryClient.invalidateQueries({
							queryKey: ['test-controller', 'findOne', response.id],
						});
					}
				},
				onError: (err) => handleApiError(err),
			},
		});

	const { mutateAsync: updateTest, isPending: isUpdating } =
		useTestControllerUpdate({
			mutation: {
				onSuccess: () => {
					toast.success(t('IELTS test muvaffaqiyatli yangilandi'));
					// Invalidate and refetch the test data to get updated IDs
					if (testId) {
						queryClient.invalidateQueries({
							queryKey: ['test-controller', 'findOne', testId],
						});
					}
				},
				onError: (err) => handleApiError(err),
			},
		});

	const handleOnSubmit = async (data: IELTSReadingTestFormSchemaType) => {
		// Validate test has sections
		if (!data.sections?.length) {
			toast.error(t("Testda bo'limlar (sections) kiritilmadi"));
			return;
		}

		// Validate each section has question groups
		const sectionsWithoutGroups = data.sections.filter(
			(s) => !s.question_groups?.length,
		);
		if (sectionsWithoutGroups.length > 0) {
			toast.error(
				t("Ba'zi bo'limlarda savol guruhlari (question groups) kiritilmadi"),
			);
			return;
		}

		// Validate each group has questions
		const groupsWithoutQuestions = data.sections.flatMap((s) =>
			s.question_groups.filter((g) => !g.questions?.length),
		);
		if (groupsWithoutQuestions.length > 0) {
			toast.error(t("Ba'zi guruhlarda savollar kiritilmadi"));
			return;
		}

		const payload = buildPayload(data);

		try {
			if (testId) {
				await updateTest({ id: testId!, data: payload });
			} else {
				await createTest({ data: payload });
			}
		} catch (error) {
			// Error handling is done in mutation callbacks
		}
	};

	return {
		handleOnSubmit,
		isPending: isCreating || isUpdating,
	};
}
