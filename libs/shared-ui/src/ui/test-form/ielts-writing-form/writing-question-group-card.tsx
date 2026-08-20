import {
	Button,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	MinimalTiptapEditor,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import {
	ChevronDown,
	ChevronUp,
	FileText,
	Plus,
	Trash2,
} from 'lucide-react';
import { memo, useCallback, useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';
import { IELTSWritingQuestionType } from '@esm-front/shared/schema';
import { WritingQuestionCard } from './writing-question-card';

// Task 1 question types
const task1QuestionTypes = [
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK1_LINE_GRAPH, label: 'Line Graph' },
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK1_BAR_CHART, label: 'Bar Chart' },
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK1_PIE_CHART, label: 'Pie Chart' },
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK1_TABLE, label: 'Table' },
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK1_MAP, label: 'Map' },
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK1_PROCESS, label: 'Process' },
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK1_MIXED, label: 'Mixed' },
];

// Task 2 question types
const task2QuestionTypes = [
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK2_OPINION, label: 'Opinion Essay' },
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK2_DISCUSSION, label: 'Discussion Essay' },
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK2_PROBLEM_SOLUTION, label: 'Problem & Solution' },
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK2_ADVANTAGES, label: 'Advantages & Disadvantages' },
	{ value: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK2_MIXED, label: 'Mixed' },
];

interface WritingQuestionGroupCardProps {
	sectionIndex: number;
	groupIndex: number;
	remove: () => void;
	isTask1: boolean;
}

function WritingQuestionGroupCardComponent({
	sectionIndex,
	groupIndex,
	remove,
	isTask1,
}: WritingQuestionGroupCardProps) {
	const { userData } = useTestContext();

	const form = useFormContext<IELTSTestFormSchemaType>();
	const { control } = form;

	// Check if this is a new group (no ID means it's just created)
	const groupId = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.id`,
	);
	const isNewGroup = !groupId;

	// Start expanded if it's a new group or Task 1, otherwise collapsed
	const [isExpanded, setIsExpanded] = useState(isNewGroup || isTask1);

	// Manage questions within this group
	const {
		fields: questions,
		append: appendQuestion,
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

	const questionTypeOptions = isTask1 ? task1QuestionTypes : task2QuestionTypes;

	const addQuestion = useCallback(() => {
		const defaultType = isTask1
			? IELTSWritingQuestionType.WRITING_ACADEMIC_TASK1_LINE_GRAPH
			: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK2_OPINION;

		appendQuestion({
			question_number: questionNumberStart,
			question_text: '',
			question_type: defaultType as any,
			points: 0,
			question_config: {
				minWords: isTask1 ? 150 : 250,
				maxWords: isTask1 ? 200 : 300,
			},
		});
	}, [appendQuestion, questionNumberStart, isTask1]);

	// Get display label for question type
	const getQuestionTypeLabel = useCallback(
		(type: string) => {
			const allTypes = [...task1QuestionTypes, ...task2QuestionTypes];
			const found = allTypes.find((t) => t.value === type);
			return found?.label || type;
		},
		[],
	);

	return (
		<div className="overflow-hidden rounded-lg border-2 border-purple-200 bg-purple-50">
			{/* Group Header */}
			<div className="flex items-center justify-between rounded-t-lg bg-purple-100 p-3">
				<div className="flex items-center gap-2">
					<FileText className="h-4 w-4 text-purple-600" />
					<span className="font-medium text-purple-900 text-sm">
						{getQuestionTypeLabel(questionType)}
					</span>
					<span className="text-purple-600 text-xs">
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
					{/* Question Type Selection */}
					<FormField
						control={control}
						name={`sections.${sectionIndex}.question_groups.${groupIndex}.question_type`}
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									Question Type <span className="text-red-500">*</span>
								</FormLabel>
								<Select onValueChange={field.onChange} value={field.value}>
									<FormControl>
										<SelectTrigger>
											<SelectValue placeholder="Select question type" />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										{questionTypeOptions.map((option) => (
											<SelectItem key={option.value} value={option.value}>
												{option.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								<FormMessage />
							</FormItem>
						)}
					/>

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
												isTask1
													? 'e.g., Summarise the information by selecting and reporting the main features, and make comparisons where relevant.'
													: 'e.g., Write about the following topic. Give reasons for your answer and include any relevant examples from your own knowledge or experience.'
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
							{isTask1 ? 'Task 1 Configuration' : 'Task 2 Configuration'}
						</h5>

						{questions.map((question, questionIndex) => {
							return (
								<WritingQuestionCard
									key={question.id}
									sectionIndex={sectionIndex}
									groupIndex={groupIndex}
									questionIndex={questionIndex}
									isTask1={isTask1}
								/>
							);
						})}

						{questions.length === 0 && (
							<div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-center">
								<p className="mb-2 text-gray-600 text-xs">
									No questions yet.
								</p>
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

export const WritingQuestionGroupCard = memo(
	WritingQuestionGroupCardComponent,
);
