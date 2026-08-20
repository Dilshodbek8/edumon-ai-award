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
import { ChevronDown, ChevronUp, Clock, Mic, Trash2 } from 'lucide-react';
import { memo, useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';
import { SpeakingQuestionGroupCard } from './speaking-question-group-card';

// Difficulty options in English using generated enum
const difficultyOptions = [
	{ value: UpdateTestQuestionDtoDifficultyLevel.VERY_EASY, label: 'Very Easy' },
	{ value: UpdateTestQuestionDtoDifficultyLevel.EASY, label: 'Easy' },
	{ value: UpdateTestQuestionDtoDifficultyLevel.MEDIUM, label: 'Medium' },
	{ value: UpdateTestQuestionDtoDifficultyLevel.HARD, label: 'Hard' },
	{ value: UpdateTestQuestionDtoDifficultyLevel.VERY_HARD, label: 'Very Hard' },
];

interface SpeakingSectionCardProps {
	sectionIndex: number;
	remove: () => void;
}

function SpeakingSectionCardComponent({
	sectionIndex,
	remove,
}: SpeakingSectionCardProps) {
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

	// Manage question groups within this section
	const { fields: questionGroups, remove: removeGroup } = useFieldArray({
		control,
		name: `sections.${sectionIndex}.question_groups`,
	});

	const sectionTitle = form.watch(`sections.${sectionIndex}.title`);
	const partNumber = form.watch(`sections.${sectionIndex}.part_number`);
	const timeLimit = form.watch(`sections.${sectionIndex}.time_limit_minutes`);

	// Get description based on part number
	const getPartDescription = () => {
		switch (partNumber) {
			case 1:
				return 'Interview - General questions about yourself';
			case 2:
				return 'Long Turn - Speak on a topic with 1 minute preparation';
			case 3:
				return 'Discussion - Deeper discussion on abstract topics';
			default:
				return '';
		}
	};

	return (
		<div className="overflow-hidden rounded-lg border-2 border-orange-200 bg-orange-50">
			{/* Section Header */}
			<div className="flex items-center justify-between rounded-t-lg bg-orange-100 p-4">
				<div className="flex items-center gap-3">
					<Mic className="h-5 w-5 text-orange-600" />
					<div>
						<h3 className="font-semibold text-orange-900">
							{sectionTitle || `Speaking Part ${partNumber}`}
						</h3>
						<div className="flex items-center gap-2 text-sm text-orange-700">
							<Clock className="h-3 w-3" />
							<span>{timeLimit} minutes</span>
							<span>•</span>
							<span>{getPartDescription()}</span>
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
					<div className="grid gap-4 md:grid-cols-3">
						{/* Part number - auto-set and read-only */}
						<FormField
							control={control}
							name={`sections.${sectionIndex}.part_number`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>Part Number</FormLabel>
									<FormControl>
										<input
											{...field}
											value={field.value ?? ''}
											type="number"
											disabled
											className="flex h-9 w-full rounded-md border border-input bg-gray-100 px-3 py-1 text-sm shadow-sm cursor-not-allowed"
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
											placeholder={partNumber === 2 ? '4' : '5'}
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
					</div>

					{/* Question Groups */}
					<div className="mt-6 space-y-4">
						<h4 className="font-semibold text-base">Questions</h4>

						{questionGroups.map((group, groupIndex) => {
							const handleRemoveGroup = () => removeGroup(groupIndex);
							return (
								<SpeakingQuestionGroupCard
									key={group.id}
									sectionIndex={sectionIndex}
									groupIndex={groupIndex}
									remove={handleRemoveGroup}
									partNumber={partNumber}
								/>
							);
						})}
					</div>
				</div>
			)}
		</div>
	);
}

export const SpeakingSectionCard = memo(SpeakingSectionCardComponent);
