import {
	CreateTestDtoTestType,
	useTestControllerFindOne,
} from '@esm-front/shared';
import { Form } from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useFormLoadingState } from '@esm-front/shared/hooks';
import { useIELTSSubmitHandler } from '@esm-front/shared/hooks';
import {
	ieltsReadingTestFormSchema,
	type IELTSReadingTestFormSchemaType,
} from '@esm-front/shared/schema';
import IELTSReadingTestForm from './index';

export default function IELTSReadingFormWrapper() {
	const { t } = useTranslation();
	const [testId] = useQueryState('testId', parseAsString);

	// Fetch existing test data if in edit mode
	const { data: existingTest, isLoading: isLoadingTest } =
		useTestControllerFindOne(testId as string, {
			query: {
				enabled: !!testId,
			},
		});

	// Manage loading state with render delay
	const { showLoading } = useFormLoadingState(
		isLoadingTest,
		!!testId,
		!!existingTest,
	);

	const form = useForm<IELTSReadingTestFormSchemaType>({
		resolver: zodResolver(ieltsReadingTestFormSchema(t)),
		defaultValues: {
			test_type: CreateTestDtoTestType.IELTS_ACADEMIC,
			total_parts: 3,
			total_time: 60,
			sections: [],
		},
		shouldFocusError: true,
	});
	const { handleOnSubmit, isPending } = useIELTSSubmitHandler();
	// Memoize the transformation of existing test data
	const transformedTestData = useMemo(() => {
		if (!existingTest || !testId) return null;

		// Extract sections directly (not from config)
		const sections = existingTest?.sections || [];

		// Transform sections to match form schema
		const formSections = sections.map((section: any) => ({
			id: section.id,
			title: section.title,
			part_number: section.part_number,
			skill_type: section.skill_type,
			content: section.content,
			time_limit_minutes: section.time_limit_minutes,
			difficulty: section.difficulty,
			question_groups:
				section.question_groups?.map((group: any) => ({
					id: group.id,
					question_type: group.question_type,
					instruction: group.instruction,
					question_text: group.question_text, // For SUMMARY_COMPLETION: contains summary with blanks
					question_number_start: group.question_number_start,
					question_number_end: group.question_number_end,
					points: group.points,
					order_number: group.order_number,
					shared_options: group.shared_options,
					questions:
						group.questions?.map((question: any) => {
							const isMultipleChoice =
								question.question_type === 'READING_MULTIPLE_CHOICE_SINGLE' ||
								question.question_type === 'READING_MULTIPLE_CHOICE_MULTI';

							// Transform question_config.options back to test_variants for the form
							// Only for multiple choice questions
							const test_variants = isMultipleChoice
								? question.question_config?.options?.map((option: any) => ({
										name: option.text,
										photo_id: option.photo_id,
										is_correct: option.isCorrect,
									})) || []
								: undefined;

							return {
								id: question.id,
								question_number: question.question_number,
								question_text: question.question_text,
								question_type: question.question_type,
								points: question.points,
								explanation: question.explanation || '',
								from_passage: question.from_passage || '',
								photo_id: question.photo_id,
								question_config: question.question_config,
								linked_question_id: question.linked_question_id || null,
								...(isMultipleChoice && { test_variants }),
							};
						}) || [],
				})) || [],
		}));

		return {
			name: existingTest.name,
			course_id: existingTest.course_id,
			test_type: CreateTestDtoTestType.IELTS_ACADEMIC,
			total_parts: existingTest.total_parts || 3,
			total_time: existingTest.total_time || 60,
			sections: formSections,
		};
	}, [existingTest, testId]);

	// Load existing test data into form when available
	useEffect(() => {
		if (transformedTestData) {
			form.reset(transformedTestData);
		}
	}, [transformedTestData, form]);

	// Wrap submit handler with error logging
	const handleSubmitWithLogging = form.handleSubmit(handleOnSubmit, (errors) => {
		console.log('=== FORM VALIDATION ERRORS ===');
		console.log('Full errors object:', JSON.stringify(errors, null, 2));
		console.log('Form values:', form.getValues());

		// Log section-level errors
		if (errors.sections && Array.isArray(errors.sections)) {
			console.log('Section errors:', errors.sections);
			errors.sections.forEach((section: any, sectionIdx: number) => {
				if (section) {
					console.log(`\n--- Section ${sectionIdx} errors ---`, section);

					// Log question group errors
					if (section.question_groups && Array.isArray(section.question_groups)) {
						section.question_groups.forEach((group: any, groupIdx: number) => {
							if (group) {
								console.log(`\n  --- Question Group ${groupIdx} errors ---`, group);

								// Log individual question errors
								if (group.questions && Array.isArray(group.questions)) {
									group.questions.forEach((question: any, questionIdx: number) => {
										if (question) {
											console.log(
												`\n    --- Question ${questionIdx} errors ---`,
												question,
											);
										}
									});
								} else if (group.questions) {
									// questions might be an object with error message
									console.log(
										`\n  --- Questions errors (non-array) ---`,
										group.questions,
									);
								}
							}
						});
					} else if (section.question_groups) {
						// question_groups might be an object with error message
						console.log(
							`\n--- Question groups errors (non-array) ---`,
							section.question_groups,
						);
					}
				}
			});
		}

		console.log('=== END FORM VALIDATION ERRORS ===');
	});

	return (
		<Form {...form}>
			<form
				onSubmit={handleSubmitWithLogging}
				className="relative flex h-full flex-col justify-between"
			>
				<IELTSReadingTestForm isPending={isPending} isLoadingTest={showLoading} />
			</form>
		</Form>
	);
}
