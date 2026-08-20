import {
	Button,
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	MinimalTiptapEditor,
} from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import { ChevronDown, ChevronUp, Settings, Trash2 } from 'lucide-react';
import { memo, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';

interface SpeakingQuestionCardProps {
	sectionIndex: number;
	groupIndex: number;
	questionIndex: number;
	partNumber: number;
	onRemove: () => void;
	canRemove: boolean;
}

function SpeakingQuestionCardComponent({
	sectionIndex,
	groupIndex,
	questionIndex,
	partNumber,
	onRemove,
	canRemove,
}: SpeakingQuestionCardProps) {
	const { userData } = useTestContext();

	const form = useFormContext<IELTSTestFormSchemaType>();
	const { control } = form;

	// State for collapsible sections
	const [isSampleAnswerOpen, setIsSampleAnswerOpen] = useState(false);

	// Base field path for this question
	const basePath =
		`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}` as const;

	const questionNumber = form.watch(`${basePath}.question_number`);

	// Get placeholder based on part number
	const getQuestionPlaceholder = () => {
		switch (partNumber) {
			case 1:
				return 'e.g., "What is your full name?", "Where are you from?", "Do you work or study?"';
			case 2:
				return 'e.g., "Describe a book you have read recently. You should say: what the book was about, when you read it, why you chose to read it, and explain what you learned from it."';
			case 3:
				return 'e.g., "How have reading habits changed in recent years?", "Do you think technology has affected how people read?"';
			default:
				return 'Enter the question text';
		}
	};

	return (
		<div className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-4">
			{/* Question Header */}
			<div className="flex items-center justify-between">
				<span className="font-medium text-gray-700 text-sm">
					Question {questionNumber}
				</span>
				{canRemove && (
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={onRemove}
						className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
					>
						<Trash2 className="h-4 w-4" />
					</Button>
				)}
			</div>

			{/* Question Text */}
			<FormField
				control={control}
				name={`${basePath}.question_text`}
				render={({ field }) => (
					<FormItem>
						<FormLabel>
							{partNumber === 2 ? 'Cue Card Content' : 'Question'}{' '}
							<span className="text-red-500">*</span>
						</FormLabel>
						<FormControl>
							<MinimalTiptapEditor
								{...field}
								organizationId={userData?.active_org_id}
								className="min-h-24 w-full rounded-xl"
								editorContentClassName="overflow-auto h-full flex grow"
								placeholder={getQuestionPlaceholder()}
								editorClassName="focus:outline-none px-5 py-4 h-full grow"
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>

			{/* Part 2 specific: Prep Time and Speaking Time */}
			{partNumber === 2 && (
				<div className="grid gap-4 md:grid-cols-2">
					<FormField
						control={control}
						name={`${basePath}.question_config.prepTime`}
						render={({ field: { value, onChange, ...field } }) => (
							<FormItem>
								<FormLabel>Preparation Time (minutes)</FormLabel>
								<FormControl>
									<input
										{...field}
										type="number"
										value={value ?? 1}
										onChange={(e) => {
											const num = Number(e.target.value);
											if (!Number.isNaN(num)) {
												onChange(num);
											}
										}}
										min={1}
										max={2}
										className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
									/>
								</FormControl>
								<p className="text-xs text-gray-500">
									Standard IELTS allows 1 minute preparation
								</p>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={control}
						name={`${basePath}.question_config.speakingTime`}
						render={({ field: { value, onChange, ...field } }) => (
							<FormItem>
								<FormLabel>Speaking Time (minutes)</FormLabel>
								<FormControl>
									<input
										{...field}
										type="number"
										value={value ?? 2}
										onChange={(e) => {
											const num = Number(e.target.value);
											if (!Number.isNaN(num)) {
												onChange(num);
											}
										}}
										min={1}
										max={3}
										className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
									/>
								</FormControl>
								<p className="text-xs text-gray-500">
									Standard IELTS allows 1-2 minutes speaking
								</p>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			)}

			{/* Part 2: Follow-up questions hint */}
			{partNumber === 2 && (
				<div className="rounded-lg bg-amber-50 p-3">
					<p className="text-xs text-amber-700">
						<strong>Note:</strong> After the candidate finishes speaking, the examiner
						may ask 1-2 brief follow-up questions related to the topic. These are
						typically spontaneous and not pre-scripted.
					</p>
				</div>
			)}

			{/* Sample Answer (Optional, Collapsible) */}
			<Collapsible open={isSampleAnswerOpen} onOpenChange={setIsSampleAnswerOpen}>
				<CollapsibleTrigger asChild>
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="w-full justify-between"
					>
						<div className="flex items-center gap-2">
							<Settings className="h-4 w-4" />
							<span>Sample Answer (Optional)</span>
						</div>
						{isSampleAnswerOpen ? (
							<ChevronUp className="h-4 w-4" />
						) : (
							<ChevronDown className="h-4 w-4" />
						)}
					</Button>
				</CollapsibleTrigger>
				<CollapsibleContent className="mt-3">
					<FormField
						control={control}
						name={`${basePath}.question_config.sampleAnswer`}
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<MinimalTiptapEditor
										{...field}
										organizationId={userData?.active_org_id}
										className="min-h-32 w-full rounded-xl"
										editorContentClassName="overflow-auto h-full flex grow"
										placeholder="Enter a sample answer here. This will be saved as a reference for examiners/teachers."
										editorClassName="focus:outline-none px-5 py-4 h-full grow"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</CollapsibleContent>
			</Collapsible>
		</div>
	);
}

export const SpeakingQuestionCard = memo(SpeakingQuestionCardComponent);
