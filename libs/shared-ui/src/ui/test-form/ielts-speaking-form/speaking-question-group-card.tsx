import {
	Button,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	MinimalTiptapEditor,
} from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import {
	ChevronDown,
	ChevronUp,
	MessageSquare,
	Plus,
	Trash2,
} from 'lucide-react';
import { memo, useCallback, useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';
import { IELTSSpeakingQuestionType } from '@esm-front/shared/schema';
import { SpeakingQuestionCard } from './speaking-question-card';

interface SpeakingQuestionGroupCardProps {
	sectionIndex: number;
	groupIndex: number;
	remove: () => void;
	partNumber: number;
}

function SpeakingQuestionGroupCardComponent({
	sectionIndex,
	groupIndex,
	remove,
	partNumber,
}: SpeakingQuestionGroupCardProps) {
	const { userData } = useTestContext();

	const form = useFormContext<IELTSTestFormSchemaType>();
	const { control } = form;

	// Check if this is a new group (no ID means it's just created)
	const groupId = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.id`,
	);
	const isNewGroup = !groupId;

	// Start expanded if it's a new group, otherwise collapsed for better performance
	const [isExpanded, setIsExpanded] = useState(isNewGroup);

	// Manage questions within this group
	const {
		fields: questions,
		append: appendQuestion,
		remove: removeQuestion,
	} = useFieldArray({
		control,
		name: `sections.${sectionIndex}.question_groups.${groupIndex}.questions`,
	});

	// Watch question type for display
	const questionType = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_type`,
	);

	const questionNumberStart = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_start`,
	);
	const questionNumberEnd = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
	);

	// Get display label for question type
	const getQuestionTypeLabel = useCallback((type: string) => {
		switch (type) {
			case IELTSSpeakingQuestionType.SPEAKING_PART1_INTERVIEW:
				return 'Interview Questions';
			case IELTSSpeakingQuestionType.SPEAKING_PART2_LONG_TURN:
				return 'Cue Card / Long Turn';
			case IELTSSpeakingQuestionType.SPEAKING_PART3_DISCUSSION:
				return 'Discussion Questions';
			default:
				return type;
		}
	}, []);

	// Add a new question
	const addQuestion = useCallback(() => {
		const nextQuestionNumber = questionNumberEnd + 1;

		// Determine question type based on part number
		const questionTypeForPart =
			partNumber === 1
				? IELTSSpeakingQuestionType.SPEAKING_PART1_INTERVIEW
				: partNumber === 2
					? IELTSSpeakingQuestionType.SPEAKING_PART2_LONG_TURN
					: IELTSSpeakingQuestionType.SPEAKING_PART3_DISCUSSION;

		appendQuestion({
			question_number: nextQuestionNumber,
			question_text: '',
			question_type: questionTypeForPart as any,
			points: 0,
			question_config: {
				prepTime: partNumber === 2 ? 1 : undefined,
				speakingTime: partNumber === 2 ? 2 : undefined,
			},
		});

		// Update question_number_end
		form.setValue(
			`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
			nextQuestionNumber,
		);
	}, [
		appendQuestion,
		questionNumberEnd,
		partNumber,
		form,
		sectionIndex,
		groupIndex,
	]);

	// Handle removing a question
	const handleRemoveQuestion = useCallback(
		(questionIndex: number) => {
			if (questions.length <= 1) return; // Don't remove the last question

			removeQuestion(questionIndex);

			// Update question numbers for remaining questions
			const remainingQuestions = questions.filter((_, i) => i !== questionIndex);
			remainingQuestions.forEach((_, idx) => {
				form.setValue(
					`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${idx}.question_number`,
					questionNumberStart + idx,
				);
			});

			// Update question_number_end
			form.setValue(
				`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
				questionNumberStart + remainingQuestions.length - 1,
			);
		},
		[
			questions,
			removeQuestion,
			form,
			sectionIndex,
			groupIndex,
			questionNumberStart,
		],
	);

	return (
		<div className="overflow-hidden rounded-lg border-2 border-amber-200 bg-amber-50">
			{/* Group Header */}
			<div className="flex items-center justify-between rounded-t-lg bg-amber-100 p-3">
				<div className="flex items-center gap-2">
					<MessageSquare className="h-4 w-4 text-amber-600" />
					<span className="font-medium text-amber-900 text-sm">
						{getQuestionTypeLabel(questionType)}
					</span>
					<span className="text-amber-600 text-xs">
						(Q{questionNumberStart}
						{questionNumberEnd !== questionNumberStart && `-${questionNumberEnd}`})
					</span>
				</div>
				<div className="flex items-center gap-2">
					<Button
						type="button"
						size="icon"
						variant="ghost"
						onClick={() => setIsExpanded(!isExpanded)}
						className="h-8 w-8"
					>
						{isExpanded ? (
							<ChevronUp className="h-4 w-4" />
						) : (
							<ChevronDown className="h-4 w-4" />
						)}
					</Button>
					<Button
						type="button"
						size="icon"
						variant="ghost"
						onClick={remove}
						className="h-8 w-8 text-red-600 hover:text-red-700"
					>
						<Trash2 className="h-4 w-4" />
					</Button>
				</div>
			</div>

			{/* Group Content */}
			{isExpanded && (
				<div className="space-y-4 bg-white p-4">
					{/* Instruction */}
					<div>
						<FormLabel className="mb-2 block">
							Instruction <span className="text-red-500">*</span>
						</FormLabel>
						<FormField
							control={control}
							name={`sections.${sectionIndex}.question_groups.${groupIndex}.instruction`}
							render={({ field }) => (
								<FormItem>
									<FormControl>
										<MinimalTiptapEditor
											{...field}
											organizationId={userData?.active_org_id}
											className="min-h-24 w-full rounded-xl"
											editorContentClassName="overflow-auto h-full flex grow"
											placeholder={
												partNumber === 1
													? 'e.g., The examiner will ask you general questions about yourself and familiar topics.'
													: partNumber === 2
														? 'e.g., You will have 1 minute to prepare and make notes before speaking for 1-2 minutes.'
														: 'e.g., The examiner will ask you more abstract questions related to the topic in Part 2.'
											}
											editorClassName="focus:outline-none px-5 py-4 h-full grow"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					{/* Questions List */}
					<div className="mt-4 space-y-3">
						<h5 className="font-semibold text-sm">
							{partNumber === 2 ? 'Cue Card Topic' : 'Questions'}
						</h5>

						{questions.map((question, questionIndex) => {
							return (
								<SpeakingQuestionCard
									key={question.id}
									sectionIndex={sectionIndex}
									groupIndex={groupIndex}
									questionIndex={questionIndex}
									partNumber={partNumber}
									onRemove={() => handleRemoveQuestion(questionIndex)}
									canRemove={questions.length > 1}
								/>
							);
						})}

						{questions.length === 0 && (
							<div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-center">
								<p className="text-gray-600 text-xs">
									No questions added yet. Click "Add Question" to add one.
								</p>
							</div>
						)}

						{/* Add Question button - below questions */}
						{partNumber !== 2 && questions.length > 0 && (
							<div className="flex justify-center pt-2">
								<Button type="button" variant="outline" size="sm" onClick={addQuestion}>
									<Plus className="mr-2 h-3 w-3" />
									Add Question
								</Button>
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
}

export const SpeakingQuestionGroupCard = memo(
	SpeakingQuestionGroupCardComponent,
);
