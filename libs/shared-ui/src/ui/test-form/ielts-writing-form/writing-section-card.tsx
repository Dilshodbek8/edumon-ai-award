import {
	Button,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { UpdateTestQuestionDtoDifficultyLevel } from '@esm-front/shared';
import { IELTSWritingQuestionType } from '@esm-front/shared/schema';
import { ChevronDown, ChevronUp, Clock, FileText, Plus, Trash2 } from 'lucide-react';
import { memo, useCallback, useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';
import { WritingQuestionGroupCard } from './writing-question-group-card';

// Difficulty options in English using generated enum
const difficultyOptions = [
	{ value: UpdateTestQuestionDtoDifficultyLevel.VERY_EASY, label: 'Very Easy' },
	{ value: UpdateTestQuestionDtoDifficultyLevel.EASY, label: 'Easy' },
	{ value: UpdateTestQuestionDtoDifficultyLevel.MEDIUM, label: 'Medium' },
	{ value: UpdateTestQuestionDtoDifficultyLevel.HARD, label: 'Hard' },
	{ value: UpdateTestQuestionDtoDifficultyLevel.VERY_HARD, label: 'Very Hard' },
];

interface WritingSectionCardProps {
	sectionIndex: number;
	remove: () => void;
}

function WritingSectionCardComponent({
	sectionIndex,
	remove,
}: WritingSectionCardProps) {
	const form = useFormContext<IELTSTestFormSchemaType>();
	const { control } = form;

	// Check if this is a new section (no ID means it's just created)
	const sectionId = form.watch(`sections.${sectionIndex}.id`);
	const isNewSection = !sectionId;

	// Start expanded if it's a new section OR the first section
	const [isExpanded, setIsExpanded] = useState(
		isNewSection || sectionIndex === 0,
	);

	// State for controlled number inputs
	const [timeLimitLocal, setTimeLimitLocal] = useState<string>(() => {
		const value = form.getValues(`sections.${sectionIndex}.time_limit_minutes`);
		return value?.toString() || '';
	});

	const sectionTitle = form.watch(`sections.${sectionIndex}.title`);
	const partNumber = form.watch(`sections.${sectionIndex}.part_number`);
	const timeLimit = form.watch(`sections.${sectionIndex}.time_limit_minutes`);

	// Determine if this is Task 1 or Task 2
	const isTask1 = partNumber === 1;

	// Manage question groups within this section
	const { fields: questionGroups, append: appendGroup, remove: removeGroup } = useFieldArray({
		control,
		name: `sections.${sectionIndex}.question_groups`,
	});

	const addQuestionGroup = useCallback(() => {
		const defaultQuestionType = isTask1
			? IELTSWritingQuestionType.WRITING_ACADEMIC_TASK1_LINE_GRAPH
			: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK2_OPINION;

		const defaultInstruction = isTask1
			? 'Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.'
			: 'Write about the following topic. Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.';

		let nextQuestionNumber = 1;
		questionGroups.forEach((_, groupIndex) => {
			const endNum = form.getValues(
				`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
			);
			if (endNum !== undefined && endNum >= nextQuestionNumber) {
				nextQuestionNumber = endNum + 1;
			}
		});

		appendGroup({
			question_type: defaultQuestionType as any,
			question_number_start: nextQuestionNumber,
			question_number_end: nextQuestionNumber,
			instruction: defaultInstruction,
			points: 0,
			order_number: questionGroups.length + 1,
			shared_options: [],
			questions: [
				{
					question_number: nextQuestionNumber,
					question_text: '',
					question_type: defaultQuestionType as any,
					points: 0,
					question_config: {
						minWords: isTask1 ? 150 : 250,
						maxWords: isTask1 ? 200 : 300,
					},
				},
			],
		});
	}, [appendGroup, questionGroups, form, sectionIndex, isTask1]);

	return (
		<div className="overflow-hidden rounded-lg border-2 border-purple-200 bg-purple-50">
			{/* Section Header */}
			<div className="flex items-center justify-between rounded-t-lg bg-purple-100 p-4">
				<div className="flex items-center gap-3">
					<FileText className="h-5 w-5 text-purple-600" />
					<div>
						<h3 className="font-semibold text-purple-900">
							{sectionTitle || (isTask1 ? 'Writing Task 1' : 'Writing Task 2')}
						</h3>
						<div className="flex items-center gap-2 text-sm text-purple-700">
							<Clock className="h-3 w-3" />
							<span>{timeLimit} minutes</span>
							<span>•</span>
							<span>{isTask1 ? '150+ words' : '250+ words'}</span>
						</div>
					</div>
				</div>
				<div className="flex items-center gap-2">
					<Button
						type="button"
						size="icon"
						variant="ghost"
						onClick={() => setIsExpanded(!isExpanded)}
						aria-label={isExpanded ? 'Collapse' : 'Expand'}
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
						aria-label="Delete section"
						className="text-red-600 hover:text-red-700"
					>
						<Trash2 className="h-4 w-4" />
					</Button>
				</div>
			</div>

			{/* Section Content */}
			{isExpanded && (
				<div className="space-y-4 bg-white p-6">
					{/* Section Metadata */}
					<div className="grid gap-4 md:grid-cols-2">
						<FormField
							control={control}
							name={`sections.${sectionIndex}.title`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>
										Task Title <span className="text-red-500">*</span>
									</FormLabel>
									<FormControl>
										<input
											{...field}
											placeholder={isTask1 ? 'Writing Task 1' : 'Writing Task 2'}
											className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={control}
							name={`sections.${sectionIndex}.time_limit_minutes`}
							render={({ field: { value, onChange, ...field } }) => (
								<FormItem>
									<FormLabel>
										Time Limit (minutes) <span className="text-red-500">*</span>
									</FormLabel>
									<FormControl>
										<input
											{...field}
											type="number"
											placeholder={isTask1 ? '20' : '40'}
											value={timeLimitLocal}
											onChange={(e) => {
												const newValue = e.target.value;
												setTimeLimitLocal(newValue);
												if (newValue === '') {
													onChange(undefined);
												} else {
													const num = Number(newValue);
													if (!Number.isNaN(num)) {
														onChange(num);
													}
												}
											}}
											className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<div className="grid gap-4 md:grid-cols-2">
						<FormField
							control={control}
							name={`sections.${sectionIndex}.difficulty`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Difficulty Level</FormLabel>
									<Select onValueChange={field.onChange} value={field.value}>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder="Select difficulty level" />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											{difficultyOptions.map((option) => (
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

						{/* Part number is auto-set and read-only */}
						<FormField
							control={control}
							name={`sections.${sectionIndex}.part_number`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Task Number</FormLabel>
									<FormControl>
										<input
											{...field}
											type="number"
											disabled
											className="flex h-9 w-full rounded-md border border-input bg-gray-100 px-3 py-1 text-sm shadow-sm cursor-not-allowed"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>


					{/* Question Groups */}
					<div className="mt-6 space-y-4">
						<h4 className="font-semibold text-base">Question Configuration</h4>

						{questionGroups.length === 0 && (
							<div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center">
								<p className="mb-3 text-gray-600 text-sm">
									No question configuration yet.
								</p>
								<Button
									type="button"
									onClick={addQuestionGroup}
									variant="default"
									size="sm"
								>
									<Plus className="mr-2 h-4 w-4" />
									Add Question Configuration
								</Button>
							</div>
						)}

						{questionGroups.map((group, groupIndex) => {
							const handleRemoveGroup = () => removeGroup(groupIndex);
							return (
								<WritingQuestionGroupCard
									key={group.id}
									sectionIndex={sectionIndex}
									groupIndex={groupIndex}
									remove={handleRemoveGroup}
									isTask1={isTask1}
								/>
							);
						})}
					</div>
				</div>
			)}
		</div>
	);
}

export const WritingSectionCard = memo(WritingSectionCardComponent);
