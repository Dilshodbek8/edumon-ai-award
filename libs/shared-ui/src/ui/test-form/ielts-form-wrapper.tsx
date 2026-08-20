import {
	CreateTestDtoTestType,
	UpdateTestSectionDtoSkillType,
	useTestControllerFindOne,
} from '@esm-front/shared';
import { Form } from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useFormLoadingState } from '@esm-front/shared/hooks';
import { useIELTSSubmitHandler } from '@esm-front/shared/hooks';
import {
	ieltsTestFormSchema,
	type IELTSTestFormSchemaType,
} from '@esm-front/shared/schema';
import IELTSSkillSelector, { type IELTSSkill } from './ielts-skill-selector';
import IELTSTestForm from './ielts-reading-form';
import IELTSListeningForm from './ielts-listening-form';
import IELTSWritingForm from './ielts-writing-form';
import IELTSSpeakingForm from './ielts-speaking-form';
import IELTSTestMetadata from './ielts-test-metadata';

// Transform backend section data to form schema format
function transformSections(sections: any[], skillType: string) {
	const skillSections = sections.filter(
		(section: any) => section.skill_type === skillType,
	);

	return skillSections.map((section: any) => ({
		id: section.id,
		title: section.title,
		part_number: section.part_number,
		skill_type: section.skill_type,
		content: section.content,
		audio_file_id: section.audio_file || section.audio_file_id || '',
		time_limit_minutes: section.time_limit_minutes,
		difficulty: section.difficulty,
		question_groups:
			section.question_groups?.map((group: any) => ({
				id: group.id,
				question_type: group.question_type,
				instruction: group.instruction,
				question_text: group.question_text,
				question_number_start: group.question_number_start,
				question_number_end: group.question_number_end,
				points: group.points,
				order_number: group.order_number,
				shared_options: group.shared_options,
				questions:
					group.questions?.map((question: any) => {
						const questionTypeStr = question.question_type as string;
						const isMultipleChoice =
							questionTypeStr.includes('MULTIPLE_CHOICE_SINGLE') ||
							questionTypeStr.includes('MULTIPLE_CHOICE_MULTI');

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
}

export default function IELTSFormWrapper() {
	const { t } = useTranslation();
	const [testId] = useQueryState('testId', parseAsString);
	const [courseId] = useQueryState('course_id', parseAsString);
	const [testFolderId] = useQueryState('test_folder_id', parseAsString);
	const [skill, setSkill] = useQueryState('skill', parseAsString);

	// Skill state - defaults to READING
	const [selectedSkill, setSelectedSkill] = useState<IELTSSkill>(
		(skill as IELTSSkill) || UpdateTestSectionDtoSkillType.READING,
	);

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

	const form = useForm<IELTSTestFormSchemaType>({
		resolver: zodResolver(ieltsTestFormSchema(t, selectedSkill)),
		defaultValues: {
			test_type: CreateTestDtoTestType.IELTS_ACADEMIC,
			course_id: courseId || undefined,
			isPublic: false,
			sections: [],
		},
		shouldFocusError: true,
	});

	const { handleOnSubmit: originalHandleSubmit, isPending } =
		useIELTSSubmitHandler();

	// Memoize the transformation of existing test data - filter by current skill
	const transformedTestData = useMemo(() => {
		if (!existingTest || !testId) return null;

		const allSections = existingTest?.sections || [];
		const formSections = transformSections(allSections, selectedSkill);

		return {
			name: existingTest.name,
			course_id: existingTest.course_id,
			test_folder_id: existingTest.test_folder_id || '',
			test_type: CreateTestDtoTestType.IELTS_ACADEMIC,
			isPublic: existingTest.isPublic ?? false,
			audio_file_id: existingTest.audio_file || existingTest.audio_file_id || '',
			config: existingTest.config || undefined,
			sections: formSections,
		};
	}, [existingTest, testId, selectedSkill]);

	// Load existing test data into form when available or when skill changes
	useEffect(() => {
		if (transformedTestData) {
			// Editing existing test - load sections for current skill
			form.reset(transformedTestData);
		} else if (!testId) {
			// Creating new test - reset to empty sections when switching skills
			form.reset({
				name: form.getValues('name') || '',
				course_id: form.getValues('course_id') || '',
				test_folder_id: form.getValues('test_folder_id') || '',
				test_type: CreateTestDtoTestType.IELTS_ACADEMIC,
				isPublic: form.getValues('isPublic') ?? false,
				audio_file_id: form.getValues('audio_file_id') || '',
				config: form.getValues('config') || undefined,
				sections: [],
			});
		}
	}, [transformedTestData, form, testId, selectedSkill]);

	// Update URL when skill changes
	const handleSkillChange = (newSkill: IELTSSkill) => {
		// Reset sections synchronously before state update so the new form
		// component mounts with the correct data (prevents stale data flash)
		if (existingTest && testId) {
			const allSections = existingTest?.sections || [];
			const formSections = transformSections(allSections, newSkill);
			form.setValue('sections', formSections as any);
		} else {
			form.setValue('sections', []);
		}
		setSelectedSkill(newSkill);
		setSkill(newSkill);
	};

	// Calculate skill progress for skill selector
	const skillProgress = useMemo(() => {
		if (!existingTest?.sections) return {};

		const progress: any = {};
		const allSections = existingTest.sections as any[];

		// Group sections by skill_type
		Object.values(UpdateTestSectionDtoSkillType).forEach((skill) => {
			const skillSections = allSections.filter((s: any) => s.skill_type === skill);
			if (skillSections.length > 0) {
				const questionsCount = skillSections.reduce(
					(total: number, section: any) => {
						return (
							total +
							(section.question_groups?.reduce(
								(groupTotal: number, group: any) =>
									groupTotal + (group.questions?.length || 0),
								0,
							) || 0)
						);
					},
					0,
				);

				progress[skill] = {
					sectionsCount: skillSections.length,
					questionsCount,
					hasErrors: false,
				};
			}
		});

		return progress;
	}, [existingTest]);

	// Submit only the current skill's sections — backend only touches sections
	// matching the incoming skill_type, leaving other skills untouched
	const handleOnSubmit = useCallback(
		async (formData: IELTSTestFormSchemaType) => {
			await originalHandleSubmit(formData);
		},
		[originalHandleSubmit],
	);

	// Wrap submit handler with error logging
	const handleSubmitWithLogging = form.handleSubmit(handleOnSubmit, (errors) => {
		console.log('=== FORM VALIDATION ERRORS ===');
		console.log('Full errors object:', JSON.stringify(errors, null, 2));

		const formValues = form.getValues();
		console.log('Full form values:', JSON.stringify(formValues, null, 2));

		// Log section-level errors
		if (errors.sections && Array.isArray(errors.sections)) {
			console.log('\nSection errors:', errors.sections);
			errors.sections.forEach((section: any, sectionIdx: number) => {
				if (section) {
					console.log(`\n--- Section ${sectionIdx} errors ---`);
					console.log('Error:', JSON.stringify(section, null, 2));
					console.log(
						'Actual section value:',
						JSON.stringify(formValues.sections?.[sectionIdx], null, 2),
					);

					// Log question group errors
					if (section.question_groups && Array.isArray(section.question_groups)) {
						section.question_groups.forEach((group: any, groupIdx: number) => {
							if (group) {
								console.log(`\n  --- Question Group ${groupIdx} errors ---`);
								console.log('  Error:', JSON.stringify(group, null, 2));
								console.log(
									'  Actual group value:',
									JSON.stringify(
										formValues.sections?.[sectionIdx]?.question_groups?.[groupIdx],
										null,
										2,
									),
								);

								// Log individual question errors
								if (group.questions && Array.isArray(group.questions)) {
									group.questions.forEach((question: any, questionIdx: number) => {
										if (question) {
											console.log(`\n    --- Question ${questionIdx} errors ---`);
											console.log('    Error:', JSON.stringify(question, null, 2));
											console.log(
												'    Actual question value:',
												JSON.stringify(
													formValues.sections?.[sectionIdx]?.question_groups?.[groupIdx]
														?.questions?.[questionIdx],
													null,
													2,
												),
											);
										}
									});
								}
							}
						});
					}
				}
			});
		}

		console.log('\n=== END FORM VALIDATION ERRORS ===');
	});

	return (
		<Form {...form}>
			<form
				onSubmit={handleSubmitWithLogging}
				className="relative flex h-full flex-col"
			>
				{/* Test Metadata (Name, Course) - Shown for all skills */}
				<IELTSTestMetadata />

				{/* Skill selector tabs */}
				<IELTSSkillSelector
					selectedSkill={selectedSkill}
					onSkillChange={handleSkillChange}
					skillProgress={skillProgress}
				/>

				{/* Render appropriate form based on selected skill */}
				{selectedSkill === UpdateTestSectionDtoSkillType.READING && (
					<IELTSTestForm
						key="reading"
						isPending={isPending}
						isLoadingTest={showLoading}
						skillType="READING"
					/>
				)}
				{selectedSkill === UpdateTestSectionDtoSkillType.LISTENING && (
					<IELTSListeningForm
						key="listening"
						isPending={isPending}
						isLoadingTest={showLoading}
					/>
				)}
				{selectedSkill === UpdateTestSectionDtoSkillType.WRITING && (
					<IELTSWritingForm
						key="writing"
						isPending={isPending}
						isLoadingTest={showLoading}
					/>
				)}
				{selectedSkill === UpdateTestSectionDtoSkillType.SPEAKING && (
					<IELTSSpeakingForm
						key="speaking"
						isPending={isPending}
						isLoadingTest={showLoading}
					/>
				)}
			</form>
		</Form>
	);
}
