import {
	CreateTestDtoTestType,
	type CreateTestQuestionDto,
	handleApiError,
	useTestControllerCreate,
	useTestControllerUpdate,
} from '@esm-front/shared';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import type { GeneralTestFormSchemaType } from '../../schemas/test/general-schema';
import { useTestContext } from './test-context';

export function useGeneralTestSubmitHandler(
	resetForm?: () => void,
	onAfterSubmit?: () => void,
	isAppend?: boolean,
) {
	const [testId] = useQueryState('testId', parseAsString);
	const { userData, creatorType, onCreateSuccess } = useTestContext();
	const { t } = useTranslation();

	const buildPayload = (data: GeneralTestFormSchemaType) => {
		// Transform questions directly from form data (no sections)
		const questions: CreateTestQuestionDto[] = (data.questions || []).map(
			(question) => {
				// Build question_config based on question type
				let question_config = question.question_config || {};

				// For SINGLE_CHOICE and MULTIPLE_CHOICE: Transform test_variants to question_config.options
				if (
					(question.question_type === 'SINGLE_CHOICE' ||
						question.question_type === 'MULTIPLE_CHOICE') &&
					question.test_variants &&
					question.test_variants.length > 0
				) {
					question_config = {
						options: question.test_variants.map((variant, index) => ({
							key: String.fromCharCode(65 + index), // A, B, C, D...
							text: variant.name,
							photo_id: variant.photo_id as string | undefined,
							isCorrect: variant.is_correct || false,
						})),
					};
				}

				// For FILL_IN_BLANK: Use existing question_config.blanks (already in correct format)
				// No transformation needed as it's already MultipleBlanksConfig

				return {
					...(question.id && { id: question.id }), // Include id if exists (for update operations)
					question_text: question.question_text,
					photo_id: question.photo_id as string | undefined,
					question_type: question.question_type,
					points: question.points || 1,
					difficulty_level: data.difficulty_level,
					explanation: question.explanation || '',
					tags: question.tags || [],
					question_config,
				};
			},
		);

		return {
			...(creatorType === 'CLIENT' && {
				branch_id: userData?.active_branch_id as string,
			}),
			course_id: data.course_id as string,
			name: data.name,
			test_type: CreateTestDtoTestType.GENERAL,
			isPublic: data.isPublic ?? false,
			creator_type: creatorType,
			test_folder_id: data.test_folder_id || undefined,
			questions,
		};
	};

	const { mutateAsync: createTest, isPending: isCreating } =
		useTestControllerCreate({
			mutation: {
				onSuccess: () => {
					toast.success(t('Muvaffaqiyatli yaratildi'));
					onAfterSubmit?.();
					if (resetForm) resetForm();
					onCreateSuccess?.();
				},
				onError: (err) => handleApiError(err),
			},
		});

	const { mutateAsync: updateTest, isPending: isUpdating } =
		useTestControllerUpdate({
			mutation: {
				onSuccess: () => {
					toast.success(
						isAppend ? t('Savollar qoʻshildi') : t('Muvaffaqiyatli yangilandi'),
					);
					onAfterSubmit?.();
				},
				onError: (err) => handleApiError(err),
			},
		});

	const handleOnSubmit = async (data: GeneralTestFormSchemaType) => {
		// Validate that we have questions
		const hasQuestions = data.questions && data.questions.length > 0;

		if (!hasQuestions) {
			toast.error(t('Testda savollar kiritilmadi'));
			return;
		}

		const payload = buildPayload(data);

		try {
			if (testId) {
				await updateTest({ id: testId, data: payload });
			} else {
				await createTest({ data: payload });
			}
		} catch {
			// All errors are surfaced via onError callbacks above
		}
	};

	return {
		handleOnSubmit,
		/** Disabled state for the UI */
		isPending: isCreating || isUpdating,
	};
}
