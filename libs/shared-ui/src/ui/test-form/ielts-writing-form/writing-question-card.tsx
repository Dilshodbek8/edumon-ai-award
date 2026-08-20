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
import { BookOpen, ChevronDown, ChevronUp, Settings } from 'lucide-react';
import { memo, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';

interface WritingQuestionCardProps {
	sectionIndex: number;
	groupIndex: number;
	questionIndex: number;
	isTask1: boolean;
}

function WritingQuestionCardComponent({
	sectionIndex,
	groupIndex,
	questionIndex,
	isTask1,
}: WritingQuestionCardProps) {
	const { userData } = useTestContext();

	const form = useFormContext<IELTSTestFormSchemaType>();
	const { control } = form;

	// State for collapsible sections
	const [isSampleAnswerOpen, setIsSampleAnswerOpen] = useState(false);
	const [isVocabularyOpen, setIsVocabularyOpen] = useState(false);

	// State for controlled number inputs
	const [minWordsLocal, setMinWordsLocal] = useState<string>(() => {
		const value = form.getValues(
			`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}.question_config.minWords`,
		);
		return value?.toString() || (isTask1 ? '150' : '250');
	});
	const [maxWordsLocal, setMaxWordsLocal] = useState<string>(() => {
		const value = form.getValues(
			`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}.question_config.maxWords`,
		);
		return value?.toString() || (isTask1 ? '200' : '300');
	});

	// Base field path for this question
	const basePath =
		`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}` as const;

	// Get vocabulary placeholder based on task type
	const getVocabularyPlaceholder = () => {
		if (isTask1) {
			return 'e.g., increase/decrease, rise/fall, peak, fluctuate, remain stable, significant growth, gradual decline, proportion, percentage, majority, minority...';
		}
		return 'e.g., furthermore, moreover, nevertheless, consequently, in contrast, on the other hand, it is widely believed, from my perspective, a compelling argument...';
	};

	return (
		<div className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-4">
			{/* Word Count Configuration */}
			<div className="grid gap-4 md:grid-cols-2">
				<FormField
					control={control}
					name={`${basePath}.question_config.minWords`}
					render={({ field: { value, onChange, ...field } }) => (
						<FormItem>
							<FormLabel>
								Minimum Word Count <span className="text-red-500">*</span>
							</FormLabel>
							<FormControl>
								<input
									{...field}
									type="number"
									value={minWordsLocal}
									onChange={(e) => {
										const newValue = e.target.value;
										setMinWordsLocal(newValue);
										if (newValue === '') {
											onChange(undefined);
										} else {
											const num = Number(newValue);
											if (!Number.isNaN(num)) {
												onChange(num);
											}
										}
									}}
									placeholder={isTask1 ? '150' : '250'}
									className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
								/>
							</FormControl>
							<p className="text-xs text-gray-500">
								{isTask1
									? 'At least 150 words for Task 1'
									: 'At least 250 words for Task 2'}
							</p>
							<FormMessage />
						</FormItem>
					)}
				/>

				<FormField
					control={control}
					name={`${basePath}.question_config.maxWords`}
					render={({ field: { value, onChange, ...field } }) => (
						<FormItem>
							<FormLabel>Maximum Word Count</FormLabel>
							<FormControl>
								<input
									{...field}
									type="number"
									value={maxWordsLocal}
									onChange={(e) => {
										const newValue = e.target.value;
										setMaxWordsLocal(newValue);
										if (newValue === '') {
											onChange(undefined);
										} else {
											const num = Number(newValue);
											if (!Number.isNaN(num)) {
												onChange(num);
											}
										}
									}}
									placeholder={isTask1 ? '200' : '300'}
									className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
								/>
							</FormControl>
							<p className="text-xs text-gray-500">Optional - maximum word limit</p>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			{/* Useful Vocabulary (Optional, Collapsible) */}
			<Collapsible open={isVocabularyOpen} onOpenChange={setIsVocabularyOpen}>
				<CollapsibleTrigger asChild>
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="w-full justify-between"
					>
						<div className="flex items-center gap-2">
							<BookOpen className="h-4 w-4" />
							<span>Useful Vocabulary (Optional)</span>
						</div>
						{isVocabularyOpen ? (
							<ChevronUp className="h-4 w-4" />
						) : (
							<ChevronDown className="h-4 w-4" />
						)}
					</Button>
				</CollapsibleTrigger>
				<CollapsibleContent className="mt-3">
					<FormField
						control={control}
						name={`${basePath}.question_config.usefulVocabulary`}
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<MinimalTiptapEditor
										{...field}
										organizationId={userData?.active_org_id}
										className="min-h-32 w-full rounded-xl"
										editorContentClassName="overflow-auto h-full flex grow"
										placeholder={getVocabularyPlaceholder()}
										editorClassName="focus:outline-none px-5 py-4 h-full grow"
									/>
								</FormControl>
								<p className="mt-2 text-xs text-gray-500">
									{isTask1
										? 'Add useful words and phrases for describing data, trends, and comparisons. This helps improve lexical resource score.'
										: 'Add useful linking words, academic phrases, and topic-specific vocabulary. This helps improve lexical resource score.'}
								</p>
								<FormMessage />
							</FormItem>
						)}
					/>
				</CollapsibleContent>
			</Collapsible>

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
										className="min-h-48 w-full rounded-xl"
										editorContentClassName="overflow-auto h-full flex grow"
										placeholder="Enter a sample answer here. This will be saved as a reference for teachers."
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

export const WritingQuestionCard = memo(WritingQuestionCardComponent);
