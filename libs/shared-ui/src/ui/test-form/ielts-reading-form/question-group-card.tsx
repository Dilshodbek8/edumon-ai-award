import {
	Button,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	Input,
	MinimalTiptapEditor,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	detectParagraphMarkers,
} from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import { ChevronDown, ChevronUp, Plus, Target, Trash2, X } from 'lucide-react';
import { useState, memo, useCallback, useEffect } from 'react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { IELTSReadingTestFormSchemaType } from '@esm-front/shared/schema';
import { IELTSReadingQuestionType } from '@esm-front/shared/schema';
import { IELTSQuestionCard } from './question-card';

interface QuestionGroupCardProps {
	sectionIndex: number;
	groupIndex: number;
	remove: () => void;
}

function QuestionGroupCardComponent({
	sectionIndex,
	groupIndex,
	remove,
}: QuestionGroupCardProps) {
	const { t } = useTranslation();
	const { userData } = useTestContext();

	const form = useFormContext<IELTSReadingTestFormSchemaType>();
	const {
		control,
		formState: { errors },
	} = form;

	// Check if this is a new group (no ID means it's just created)
	const groupId = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.id`,
	);
	const isNewGroup = !groupId;

	// Start expanded if it's a new group, otherwise collapsed for better performance
	const [isExpanded, setIsExpanded] = useState(isNewGroup);
	// Track if this is the initial mount to prevent useEffect from running on load
	const [isInitialMount, setIsInitialMount] = useState(true);

	// Manage questions within this group
	const {
		fields: questions,
		append,
		remove: removeQuestion,
	} = useFieldArray({
		control,
		name: `sections.${sectionIndex}.question_groups.${groupIndex}.questions`,
	});

	// Manage shared options for MATCHING_INFORMATION
	const {
		fields: sharedOptions,
		append: appendOption,
		remove: removeOption,
	} = useFieldArray({
		control,
		name: `sections.${sectionIndex}.question_groups.${groupIndex}.shared_options`,
	});

	// Watch question type as it affects UI rendering
	const questionType = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_type`,
	);
	// Watch these for header display only
	const startNum = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_start`,
	);
	const endNum = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
	);

	// State for controlled number inputs - initialize from form values
	const [startNumLocal, setStartNumLocal] = useState<string>(() => {
		const value = form.getValues(
			`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_start`,
		);
		return value?.toString() || '';
	});
	const [endNumLocal, setEndNumLocal] = useState<string>(() => {
		const value = form.getValues(
			`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
		);
		return value?.toString() || '';
	});

	// Update question numbers when start number changes
	useEffect(() => {
		// Only update when group is expanded and has questions
		if (isExpanded && startNum !== undefined && questions.length > 0) {
			questions.forEach((_, index) => {
				const currentQuestionNumber = form.getValues(
					`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${index}.question_number`,
				);
				const expectedQuestionNumber = startNum + index;

				// Only update if the question number is different
				if (currentQuestionNumber !== expectedQuestionNumber) {
					form.setValue(
						`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${index}.question_number`,
						expectedQuestionNumber,
					);
				}
			});
		}
	}, [startNum, questions.length, sectionIndex, groupIndex, form, isExpanded]);

	// Mark initial mount as complete after first render
	useEffect(() => {
		setIsInitialMount(false);
	}, []);

	// Auto-generate questions from [HEADING: X] markers for MATCHING_HEADINGS
	useEffect(() => {
		if (
			questionType === IELTSReadingQuestionType.READING_MATCHING_HEADINGS &&
			isExpanded
		) {
			const sectionContent = form.watch(`sections.${sectionIndex}.content`);
			const markers = detectParagraphMarkers(sectionContent || '');
			const currentQuestions =
				form.watch(
					`sections.${sectionIndex}.question_groups.${groupIndex}.questions`,
				) || [];

			// Only auto-generate if markers exist and question count doesn't match
			if (markers.length > 0 && currentQuestions.length !== markers.length) {
				const questionNumberStart =
					form.watch(
						`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_start`,
					) || 1;

				const newQuestions = markers.map((marker, index) => {
					const questionNumber = questionNumberStart + index;

					// Try to preserve existing question if it exists
					const existingQuestion = currentQuestions.find(
						(q: any) => q.question_number === questionNumber,
					);

					return {
						...(existingQuestion?.id && { id: existingQuestion.id }),
						question_number: questionNumber,
						question_text: `Paragraph ${marker.label}`,
						question_type: IELTSReadingQuestionType.READING_MATCHING_HEADINGS,
						question_config: {
							correctAnswer: existingQuestion?.question_config?.correctAnswer || '',
						},
						points: 1,
						explanation: existingQuestion?.explanation || '',
						from_passage: existingQuestion?.from_passage || '',
					};
				});

				form.setValue(
					`sections.${sectionIndex}.question_groups.${groupIndex}.questions`,
					newQuestions,
				);

				// Update question range
				form.setValue(
					`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
					questionNumberStart + markers.length - 1,
				);
			}
		}
	}, [questionType, sectionIndex, groupIndex, form, isExpanded]);

	// When question type changes, automatically delete all questions
	// This prevents type mismatches between group and individual questions
	useEffect(() => {
		// Skip on initial mount
		if (isInitialMount) return;

		// Skip if no questions exist
		if (questions.length === 0) return;

		// Check if any question has a different type than the group
		const hasTypeMismatch = questions.some((_, index) => {
			const questionQuestionType = form.getValues(
				`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${index}.question_type`,
			);
			return questionQuestionType !== questionType;
		});

		// If there's a type mismatch, remove all questions
		if (hasTypeMismatch) {
			// Remove questions in reverse order to avoid index shifting issues
			for (let i = questions.length - 1; i >= 0; i--) {
				removeQuestion(i);
			}
		}
	}, [
		questionType,
		questions.length,
		sectionIndex,
		groupIndex,
		form,
		isInitialMount,
		removeQuestion,
		questions,
	]);

	const addQuestion = useCallback(() => {
		// Find the maximum question number in this group, then add 1
		let nextQuestionNumber = startNum || 1;
		if (questions.length > 0) {
			const maxQuestionNumber = Math.max(
				...questions.map((q: any) => q.question_number || startNum || 1),
			);
			nextQuestionNumber = maxQuestionNumber + 1;
		}

		const isSummaryCompletion =
			questionType === IELTSReadingQuestionType.READING_SUMMARY_COMPLETION;
		const isNoteCompletion =
			questionType === IELTSReadingQuestionType.READING_NOTE_COMPLETION;
		const isMatchingInformation =
			questionType === IELTSReadingQuestionType.READING_MATCHING_INFORMATION;
		const isMatchingFeatures =
			questionType === IELTSReadingQuestionType.READING_MATCHING_FEATURES;
		const isTableCompletion =
			questionType === IELTSReadingQuestionType.READING_TABLE_COMPLETION;
		const isMatchingHeadings =
			questionType === IELTSReadingQuestionType.READING_MATCHING_HEADINGS;
		const isSentenceCompletion =
			questionType === IELTSReadingQuestionType.READING_SENTENCE_COMPLETION;
		const isMatchingSentenceEndings =
			questionType === IELTSReadingQuestionType.READING_MATCHING_SENTENCE_ENDINGS;
		const isFlowChartCompletion =
			questionType === IELTSReadingQuestionType.READING_FLOW_CHART_COMPLETION;
		const isMultipleChoice =
			questionType === IELTSReadingQuestionType.READING_MULTIPLE_CHOICE_SINGLE ||
			questionType === IELTSReadingQuestionType.READING_MULTIPLE_CHOICE_MULTI;

		append({
			question_number: nextQuestionNumber,
			question_text: '',
			question_type: questionType,
			points: 1,
			explanation: '',
			linked_question_id: null,
			// Only add test_variants for multiple choice questions
			...(isMultipleChoice && {
				test_variants: [],
				question_config: {
					options: [],
				},
			}),
			// For SUMMARY_COMPLETION, NOTE_COMPLETION, TABLE_COMPLETION, FLOW_CHART_COMPLETION & SENTENCE_COMPLETION: each question IS one blank
			...((isSummaryCompletion ||
				isNoteCompletion ||
				isTableCompletion ||
				isFlowChartCompletion ||
				isSentenceCompletion) && {
				question_config: {
					correctAnswers: [''],
					caseSensitive: false,
				},
			}),
			// For MATCHING_INFORMATION, MATCHING_FEATURES, MATCHING_HEADINGS & MATCHING_SENTENCE_ENDINGS: each question has a correctAnswer (option key)
			...((isMatchingInformation ||
				isMatchingFeatures ||
				isMatchingHeadings ||
				isMatchingSentenceEndings) && {
				question_config: {
					correctAnswer: '',
				},
			}),
			// For TRUE/FALSE/NOT GIVEN and YES/NO/NOT GIVEN
			...(!isMultipleChoice &&
				!isSummaryCompletion &&
				!isNoteCompletion &&
				!isTableCompletion &&
				!isFlowChartCompletion &&
				!isSentenceCompletion &&
				!isMatchingInformation &&
				!isMatchingFeatures &&
				!isMatchingHeadings &&
				!isMatchingSentenceEndings && {
					question_config: {
						correctAnswer: '',
					},
				}),
		});

		// Auto-update end number to be the maximum question number
		const newEndNum = Math.max(
			endNum || startNum || 1,
			nextQuestionNumber,
			...questions.map((q: any) => q.question_number || startNum || 1),
		);
		form.setValue(
			`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
			newEndNum,
		);
	}, [
		questions,
		startNum,
		endNum,
		questionType,
		append,
		form,
		sectionIndex,
		groupIndex,
	]);

	const getQuestionTypeLabel = useCallback(
		(type: string) => {
			switch (type) {
				case IELTSReadingQuestionType.READING_MULTIPLE_CHOICE_SINGLE:
					return t('Bir tanlov (Multiple Choice - Single)');
				case IELTSReadingQuestionType.READING_MULTIPLE_CHOICE_MULTI:
					return t("Ko'p tanlov (Multiple Choice - Multi)");
				case IELTSReadingQuestionType.READING_TRUE_FALSE_NOT_GIVEN:
					return t('True/False/Not Given');
				case IELTSReadingQuestionType.READING_YES_NO_NOT_GIVEN:
					return t('Yes/No/Not Given');
				case IELTSReadingQuestionType.READING_SUMMARY_COMPLETION:
					return t('Summary Completion');
				case IELTSReadingQuestionType.READING_NOTE_COMPLETION:
					return t('Note Completion');
				case IELTSReadingQuestionType.READING_MATCHING_INFORMATION:
					return t('Matching Information');
				case IELTSReadingQuestionType.READING_MATCHING_FEATURES:
					return t('Matching Features');
				case IELTSReadingQuestionType.READING_TABLE_COMPLETION:
					return t('Table Completion');
				case IELTSReadingQuestionType.READING_MATCHING_HEADINGS:
					return t('Matching Headings');
				case IELTSReadingQuestionType.READING_SENTENCE_COMPLETION:
					return t('Sentence Completion');
				case IELTSReadingQuestionType.READING_MATCHING_SENTENCE_ENDINGS:
					return t('Matching Sentence Endings');
				case IELTSReadingQuestionType.READING_FLOW_CHART_COMPLETION:
					return t('Flow Chart Completion');
				default:
					return type;
			}
		},
		[t],
	);

	// Get the questions error message
	const questionsError =
		errors?.sections?.[sectionIndex]?.question_groups?.[groupIndex]?.questions
			?.root?.message;

	// Memoize roman numerals array
	const romanNumerals = [
		'i',
		'ii',
		'iii',
		'iv',
		'v',
		'vi',
		'vii',
		'viii',
		'ix',
		'x',
		'xi',
		'xii',
		'xiii',
		'xiv',
		'xv',
		'xvi',
		'xvii',
		'xviii',
		'xix',
		'xx',
	];

	const handleAddHeading = useCallback(() => {
		// Use roman numerals i, ii, iii... for heading options (authentic IELTS format)
		const nextKey =
			romanNumerals[sharedOptions.length] || `${sharedOptions.length + 1}`;
		appendOption({
			optionKey: nextKey,
			optionText: '',
		});
	}, [sharedOptions.length, appendOption, romanNumerals]);

	const handleAddSentenceEnding = useCallback(() => {
		appendOption({
			optionKey: String.fromCharCode(65 + sharedOptions.length), // A, B, C...
			optionText: '',
		});
	}, [sharedOptions.length, appendOption]);

	const handleAddMatchingOption = useCallback(() => {
		appendOption({
			optionKey: String.fromCharCode(65 + sharedOptions.length), // A, B, C...
			optionText: '',
		});
	}, [sharedOptions.length, appendOption]);

	return (
		<div className="overflow-hidden rounded-lg border-2 border-purple-200 bg-purple-50">
			{/* Group Header */}
			<div className="flex items-center justify-between rounded-t-lg bg-purple-100 p-3">
				<div className="flex items-center gap-2">
					<Target className="h-4 w-4 text-purple-600" />
					<span className="font-medium text-purple-900 text-sm">
						{getQuestionTypeLabel(questionType)} (Q{startNum}-{endNum})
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
					{/* Group Settings */}
					<div className="space-y-4">
						{/* Question Type */}
						<FormField
							control={control}
							name={`sections.${sectionIndex}.question_groups.${groupIndex}.question_type`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t('Savol turi')}</FormLabel>
									<Select onValueChange={field.onChange} value={field.value}>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder={t('Savol turini tanlang')} />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											<SelectItem
												value={IELTSReadingQuestionType.READING_MULTIPLE_CHOICE_SINGLE}
											>
												{t('Bir tanlov (Multiple Choice - Single)')}
											</SelectItem>
											<SelectItem
												value={IELTSReadingQuestionType.READING_MULTIPLE_CHOICE_MULTI}
											>
												{t("Ko'p tanlov (Multiple Choice - Multi)")}
											</SelectItem>
											<SelectItem
												value={IELTSReadingQuestionType.READING_TRUE_FALSE_NOT_GIVEN}
											>
												{t('True/False/Not Given')}
											</SelectItem>
											<SelectItem
												value={IELTSReadingQuestionType.READING_YES_NO_NOT_GIVEN}
											>
												{t('Yes/No/Not Given')}
											</SelectItem>
											<SelectItem
												value={IELTSReadingQuestionType.READING_SUMMARY_COMPLETION}
											>
												{t('Summary Completion')}
											</SelectItem>
											<SelectItem value={IELTSReadingQuestionType.READING_NOTE_COMPLETION}>
												{t('Note Completion')}
											</SelectItem>
											<SelectItem
												value={IELTSReadingQuestionType.READING_MATCHING_INFORMATION}
											>
												{t('Matching Information')}
											</SelectItem>
											<SelectItem
												value={IELTSReadingQuestionType.READING_MATCHING_FEATURES}
											>
												{t('Matching Features')}
											</SelectItem>
											<SelectItem
												value={IELTSReadingQuestionType.READING_TABLE_COMPLETION}
											>
												{t('Table Completion')}
											</SelectItem>
											<SelectItem
												value={IELTSReadingQuestionType.READING_MATCHING_HEADINGS}
											>
												{t('Matching Headings')}
											</SelectItem>
											<SelectItem
												value={IELTSReadingQuestionType.READING_SENTENCE_COMPLETION}
											>
												{t('Sentence Completion')}
											</SelectItem>
											<SelectItem
												value={IELTSReadingQuestionType.READING_MATCHING_SENTENCE_ENDINGS}
											>
												{t('Matching Sentence Endings')}
											</SelectItem>
											<SelectItem
												value={IELTSReadingQuestionType.READING_FLOW_CHART_COMPLETION}
											>
												{t('Flow Chart Completion')}
											</SelectItem>
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Question Number Range */}
						<div className="grid gap-4 md:grid-cols-2">
							<FormField
								control={control}
								name={`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_start`}
								render={({ field: { value, onChange, ...field } }) => (
									<FormItem>
										<FormLabel>
											{t('Boshlanish savol raqami')}{' '}
											<span className="text-red-500">*</span>
										</FormLabel>
										<FormControl>
											<input
												{...field}
												type="number"
												value={startNumLocal}
												onChange={(e) => {
													const newValue = e.target.value;
													setStartNumLocal(newValue);
													if (newValue === '') {
														onChange(undefined);
													} else {
														const num = Number(newValue);
														if (!Number.isNaN(num)) {
															onChange(num);
														}
													}
												}}
												className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={control}
								name={`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`}
								render={({ field: { value, onChange, ...field } }) => (
									<FormItem>
										<FormLabel>
											{t('Tugash savol raqami')} <span className="text-red-500">*</span>
										</FormLabel>
										<FormControl>
											<input
												{...field}
												type="number"
												value={endNumLocal}
												onChange={(e) => {
													const newValue = e.target.value;
													setEndNumLocal(newValue);
													if (newValue === '') {
														onChange(undefined);
													} else {
														const num = Number(newValue);
														if (!Number.isNaN(num)) {
															onChange(num);
														}
													}
												}}
												className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						{/* Instruction */}
						<div>
							<FormLabel className="mb-2 block">
								{t("Ko'rsatma (Instruction)")} <span className="text-red-500">*</span>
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
												className="min-h-32 w-full rounded-xl"
												editorContentClassName="overflow-auto h-full flex grow"
												placeholder={t(
													"Guruh uchun ko'rsatmani kiriting. Masalan: 'Choose the correct letter, A, B, C or D.'",
												)}
												editorClassName="focus:outline-none px-5 py-4 h-full grow"
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						{/* Summary/Note/Table Text - For SUMMARY_COMPLETION, NOTE_COMPLETION, TABLE_COMPLETION */}
						{(questionType === IELTSReadingQuestionType.READING_SUMMARY_COMPLETION ||
							questionType === IELTSReadingQuestionType.READING_NOTE_COMPLETION ||
							questionType === IELTSReadingQuestionType.READING_TABLE_COMPLETION) && (
							<div>
								<FormLabel className="mb-2 block">
									{questionType === IELTSReadingQuestionType.READING_SUMMARY_COMPLETION
										? t("Summary matni (bo'sh joylar bilan)")
										: questionType === IELTSReadingQuestionType.READING_NOTE_COMPLETION
											? t("Notes matni (bo'sh joylar bilan)")
											: t("Jadval matni (bo'sh joylar bilan)")}{' '}
									<span className="text-red-500">*</span>
								</FormLabel>
								<p className="mb-2 text-xs text-gray-500">
									{questionType === IELTSReadingQuestionType.READING_TABLE_COMPLETION
										? t(
												"Jadval yarating va bo'sh joylarni ______ (6 ta pastki chiziq) bilan belgilang",
											)
										: t("Bo'sh joylarni ______ (6 ta pastki chiziq) bilan belgilang")}
								</p>
								<FormField
									control={control}
									name={`sections.${sectionIndex}.question_groups.${groupIndex}.question_text`}
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<MinimalTiptapEditor
													{...field}
													organizationId={userData?.active_org_id}
													className="min-h-40 w-full rounded-xl"
													editorContentClassName="overflow-auto h-full flex grow"
													showBlankConverter={true}
													placeholder={
														questionType ===
														IELTSReadingQuestionType.READING_SUMMARY_COMPLETION
															? t(
																	"Summary matnini kiriting. Bo'sh joylarni ______ bilan belgilang. Masalan: The study found that ______ was the main factor...",
																)
															: questionType ===
																	IELTSReadingQuestionType.READING_NOTE_COMPLETION
																? t(
																		"Notes matnini kiriting. Bo'sh joylarni ______ bilan belgilang. Masalan: • studied art, then worked as a ______ in various places",
																	)
																: t(
																		"Jadval yarating va bo'sh joylarni ______ bilan belgilang. Jadval yaratish uchun toolbar dan foydalaning.",
																	)
													}
													editorClassName="focus:outline-none px-5 py-4 h-full grow"
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
						)}

						{/* Matching Headings - List of Headings (i, ii, iii...) */}
						{questionType === IELTSReadingQuestionType.READING_MATCHING_HEADINGS && (
							<div>
								<div className="mb-2 flex items-center justify-between">
									<FormLabel>
										{t("Sarlavhalar ro'yxati (List of Headings)")}{' '}
										<span className="text-red-500">*</span>
									</FormLabel>
									<Button
										type="button"
										onClick={handleAddHeading}
										variant="outline"
										size="sm"
									>
										<Plus className="mr-2 h-3 w-3" />
										{t("Sarlavha qo'shish")}
									</Button>
								</div>
								<p className="mb-2 text-xs text-gray-500">
									{t('Sarlavhalarni rim raqamlari bilan kiriting (i, ii, iii...)')}
								</p>
								<div className="space-y-2">
									{sharedOptions.map((option, optionIndex) => (
										<div key={option.id} className="flex items-start gap-2">
											{/* Option Key (i, ii, iii...) */}
											<FormField
												control={control}
												name={`sections.${sectionIndex}.question_groups.${groupIndex}.shared_options.${optionIndex}.optionKey`}
												render={({ field }) => (
													<FormItem>
														<FormControl>
															<Input
																{...field}
																placeholder="i"
																className="h-9 w-16 text-center text-xs"
																maxLength={4}
															/>
														</FormControl>
													</FormItem>
												)}
											/>
											{/* Heading Text */}
											<FormField
												control={control}
												name={`sections.${sectionIndex}.question_groups.${groupIndex}.shared_options.${optionIndex}.optionText`}
												render={({ field }) => (
													<FormItem className="flex-1">
														<FormControl>
															<Input
																{...field}
																placeholder={t('Sarlavha matnini kiriting')}
																className="h-9 text-xs"
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>
											{/* Remove Button */}
											<Button
												type="button"
												size="icon"
												variant="ghost"
												onClick={() => removeOption(optionIndex)}
												className="h-9 w-9 text-red-600 hover:text-red-700"
											>
												<X className="h-4 w-4" />
											</Button>
										</div>
									))}
									{sharedOptions.length === 0 && (
										<p className="text-xs text-gray-500">
											{t("Hali sarlavhalar qo'shilmagan")}
										</p>
									)}
								</div>

								{/* Show auto-generated questions list */}
								<div className="mt-4 pt-4 border-t border-gray-200">
									<p className="text-xs font-medium text-gray-700 mb-2">
										{t('Auto-generated questions from passage markers:')}
									</p>
									<div className="space-y-1">
										{(() => {
											const questionsData =
												form.watch(
													`sections.${sectionIndex}.question_groups.${groupIndex}.questions`,
												) || [];

											if (questionsData.length === 0) {
												return (
													<p className="text-xs text-gray-500">
														{t(
															'No questions generated yet. Add [HEADING: A], [HEADING: B] markers to the passage.',
														)}
													</p>
												);
											}

											return questionsData.map((q: any, idx: number) => (
												<div key={idx} className="text-xs text-gray-600">
													Q{q.question_number}: {q.question_text}
												</div>
											));
										})()}
									</div>
								</div>
							</div>
						)}

						{/* Matching Sentence Endings - List of Sentence Endings (A, B, C...) */}
						{questionType ===
							IELTSReadingQuestionType.READING_MATCHING_SENTENCE_ENDINGS && (
							<div>
								<div className="mb-2 flex items-center justify-between">
									<FormLabel>
										{t('Gap tugallanishlari (Sentence Endings)')}{' '}
										<span className="text-red-500">*</span>
									</FormLabel>
									<Button
										type="button"
										onClick={handleAddSentenceEnding}
										variant="outline"
										size="sm"
									>
										<Plus className="mr-2 h-3 w-3" />
										{t("Tugallanish qo'shish")}
									</Button>
								</div>
								<p className="mb-2 text-xs text-gray-500">
									{t('Gap tugallanishlarini A, B, C... harflari bilan kiriting')}
								</p>
								<div className="space-y-2">
									{sharedOptions.map((option, optionIndex) => (
										<div key={option.id} className="flex items-start gap-2">
											{/* Option Key (A, B, C...) */}
											<FormField
												control={control}
												name={`sections.${sectionIndex}.question_groups.${groupIndex}.shared_options.${optionIndex}.optionKey`}
												render={({ field }) => (
													<FormItem>
														<FormControl>
															<Input
																{...field}
																placeholder="A"
																className="h-9 w-16 text-center text-xs"
																maxLength={1}
															/>
														</FormControl>
													</FormItem>
												)}
											/>
											{/* Sentence Ending Text */}
											<FormField
												control={control}
												name={`sections.${sectionIndex}.question_groups.${groupIndex}.shared_options.${optionIndex}.optionText`}
												render={({ field }) => (
													<FormItem className="flex-1">
														<FormControl>
															<Input
																{...field}
																placeholder={t('Gap tugallanishi matnini kiriting')}
																className="h-9 text-xs"
															/>
														</FormControl>
														<FormMessage />
													</FormItem>
												)}
											/>
											{/* Remove Button */}
											<Button
												type="button"
												size="icon"
												variant="ghost"
												onClick={() => removeOption(optionIndex)}
												className="h-9 w-9 text-red-600 hover:text-red-700"
											>
												<X className="h-4 w-4" />
											</Button>
										</div>
									))}
									{sharedOptions.length === 0 && (
										<p className="text-xs text-gray-500">
											{t("Hali gap tugallanishlari qo'shilmagan")}
										</p>
									)}
								</div>
							</div>
						)}

						{/* Flow Chart Completion - Flow Chart Stages (A, B, C, D, E...) */}
						{questionType ===
							IELTSReadingQuestionType.READING_FLOW_CHART_COMPLETION && (
							<div>
								<div className="mb-2 flex items-center justify-between">
									<FormLabel>
										{t('Oqim diagrammasi bosqichlari (Flow Chart Stages)')}{' '}
										<span className="text-red-500">*</span>
									</FormLabel>
									<Button
										type="button"
										onClick={handleAddMatchingOption}
										variant="outline"
										size="sm"
									>
										<Plus className="mr-2 h-3 w-3" />
										{t("Bosqich qo'shish")}
									</Button>
								</div>
								<p className="mb-2 text-xs text-gray-500">
									{t(
										"Har bir bosqichni A, B, C... harflari bilan belgilang. Bo'sh joylarni ______ (6 ta pastki chiziq) bilan belgilang.",
									)}
								</p>
								<div className="space-y-0">
									{sharedOptions.map((option, optionIndex) => (
										<div key={option.id}>
											<div className="relative rounded-lg border border-gray-300 bg-white p-4 transition-all hover:border-gray-400 hover:shadow-sm">
												{/* Header with Stage Label and Delete Button */}
												<div className="mb-3 flex items-center justify-between">
													{/* Option Key (A, B, C...) */}
													<FormField
														control={control}
														name={`sections.${sectionIndex}.question_groups.${groupIndex}.shared_options.${optionIndex}.optionKey`}
														render={({ field }) => (
															<FormItem>
																<div className="flex items-center gap-2">
																	<span className="text-xs font-medium text-gray-600">
																		{t('Bosqich')}:
																	</span>
																	<FormControl>
																		<Input
																			{...field}
																			placeholder="A"
																			className="h-9 w-12 text-center font-bold text-sm"
																			maxLength={1}
																		/>
																	</FormControl>
																</div>
															</FormItem>
														)}
													/>
													{/* Remove Button - Top Right Corner */}
													<Button
														type="button"
														size="icon"
														variant="ghost"
														onClick={() => removeOption(optionIndex)}
														className="h-8 w-8 text-red-500 hover:bg-red-50 hover:text-red-700"
														title={t("Bosqichni o'chirish")}
													>
														<Trash2 className="h-4 w-4" />
													</Button>
												</div>

												{/* Stage Content with Rich Text Editor */}
												<FormField
													control={control}
													name={`sections.${sectionIndex}.question_groups.${groupIndex}.shared_options.${optionIndex}.optionText`}
													render={({ field }) => (
														<FormItem>
															<FormControl>
																<MinimalTiptapEditor
																	{...field}
																	organizationId={userData?.active_org_id}
																	className="min-h-32 w-full rounded-xl"
																	editorContentClassName="overflow-auto h-full flex grow"
																	showBlankConverter={true}
																	placeholder={t(
																		'Bosqich matnini kiriting. Masalan:\n\nSeeds\nclassifying, cleaning, and roasting\nstripping their ______',
																	)}
																	editorClassName="focus:outline-none px-4 py-3 h-full grow text-sm"
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
											</div>

											{/* Arrow between stages - show only if not the last item */}
											{optionIndex < sharedOptions.length - 1 && (
												<div className="flex justify-center py-2">
													<ChevronDown className="h-6 w-6 text-gray-400" />
												</div>
											)}
										</div>
									))}
									{sharedOptions.length === 0 && (
										<div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center">
											<p className="mb-2 text-gray-600 text-sm">
												{t("Hali bosqichlar qo'shilmagan")}
											</p>
											<p className="text-xs text-gray-500">
												{t(
													"Oqim diagrammasi bosqichlarini qo'shish uchun yuqoridagi tugmani bosing",
												)}
											</p>
										</div>
									)}
								</div>
							</div>
						)}

						{/* Matching Information - List of Names and Shared Options */}
						{(questionType ===
							IELTSReadingQuestionType.READING_MATCHING_INFORMATION ||
							questionType === IELTSReadingQuestionType.READING_MATCHING_FEATURES) && (
							<>
								{/* Statements/List Text */}
								<div>
									<FormLabel className="mb-2 block">
										{questionType === IELTSReadingQuestionType.READING_MATCHING_FEATURES
											? t('Savollar matni (Statements)')
											: t("Variantlar ro'yxati (List of Options)")}{' '}
										{questionType ===
											IELTSReadingQuestionType.READING_MATCHING_FEATURES && (
											<span className="text-red-500">*</span>
										)}
									</FormLabel>
									<p className="mb-2 text-xs text-gray-500">
										{questionType === IELTSReadingQuestionType.READING_MATCHING_FEATURES
											? t(
													"Savollarni bo'sh joylar bilan kiriting. Masalan: It is essential to adopt strategies which involve and help residents of the region. ______",
												)
											: t('Variantlarni A, B, C... harflari bilan belgilang')}
									</p>
									<FormField
										control={control}
										name={`sections.${sectionIndex}.question_groups.${groupIndex}.question_text`}
										render={({ field }) => (
											<FormItem>
												<FormControl>
													<MinimalTiptapEditor
														{...field}
														organizationId={userData?.active_org_id}
														className="min-h-32 w-full rounded-xl"
														editorContentClassName="overflow-auto h-full flex grow"
														showBlankConverter={
															questionType ===
															IELTSReadingQuestionType.READING_MATCHING_FEATURES
														}
														placeholder={
															questionType ===
															IELTSReadingQuestionType.READING_MATCHING_FEATURES
																? t(
																		"Savollarni kiriting. Har bir savol alohida qatorda bo'lsin. Masalan:\nIt is essential to adopt strategies which involve and help residents. ______\nInterventions which reduce heat are vital for our survival. ______",
																	)
																: t(
																		"Variantlar ro'yxatini kiriting. Masalan: A - Item 1, B - Item 2, C - Item 3...",
																	)
														}
														editorClassName="focus:outline-none px-5 py-4 h-full grow"
													/>
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>

								{/* Shared Options for Matching */}
								<div>
									<div className="mb-2 flex items-center justify-between">
										<FormLabel>
											{questionType === IELTSReadingQuestionType.READING_MATCHING_FEATURES
												? t('Shaxslar/Xususiyatlar (People/Features)')
												: t('Variantlar (Options)')}{' '}
											<span className="text-red-500">*</span>
										</FormLabel>
										<Button
											type="button"
											onClick={handleAddMatchingOption}
											variant="outline"
											size="sm"
										>
											<Plus className="mr-2 h-3 w-3" />
											{t("Variant qo'shish")}
										</Button>
									</div>
									<div className="space-y-2">
										{sharedOptions.map((option, optionIndex) => (
											<div key={option.id} className="flex items-start gap-2">
												{/* Option Key (A, B, C...) */}
												<FormField
													control={control}
													name={`sections.${sectionIndex}.question_groups.${groupIndex}.shared_options.${optionIndex}.optionKey`}
													render={({ field }) => (
														<FormItem>
															<FormControl>
																<Input
																	{...field}
																	placeholder="A"
																	className="h-9 w-16 text-center text-xs"
																	maxLength={1}
																/>
															</FormControl>
														</FormItem>
													)}
												/>
												{/* Option Text */}
												<FormField
													control={control}
													name={`sections.${sectionIndex}.question_groups.${groupIndex}.shared_options.${optionIndex}.optionText`}
													render={({ field }) => (
														<FormItem className="flex-1">
															<FormControl>
																<Input
																	{...field}
																	placeholder={t('Variant matnini kiriting')}
																	className="h-9 text-xs"
																/>
															</FormControl>
															<FormMessage />
														</FormItem>
													)}
												/>
												{/* Remove Button */}
												<Button
													type="button"
													size="icon"
													variant="ghost"
													onClick={() => removeOption(optionIndex)}
													className="h-9 w-9 text-red-600 hover:text-red-700"
												>
													<X className="h-4 w-4" />
												</Button>
											</div>
										))}
										{sharedOptions.length === 0 && (
											<p className="text-xs text-gray-500">
												{t("Hali variantlar qo'shilmagan")}
											</p>
										)}
									</div>
								</div>
							</>
						)}
					</div>

					{/* Questions List */}
					<div className="mt-6 space-y-3">
						<div className="flex items-center justify-between">
							<h5 className="font-semibold text-sm">{t('Savollar')}</h5>
							<Button type="button" onClick={addQuestion} variant="outline" size="sm">
								<Plus className="mr-2 h-3 w-3" />
								{t("Savol qo'shish")}
							</Button>
						</div>

						{/* Questions array validation error */}
						{questionsError && (
							<div className="rounded-lg border border-red-200 bg-red-50 p-3">
								<span className="font-medium text-red-600 text-xs">
									{questionsError}
								</span>
							</div>
						)}

						{questions.length === 0 && (
							<div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-center">
								<p className="mb-2 text-gray-600 text-xs">
									{t("Bu guruhda hali savollar yo'q")}
								</p>
								<Button type="button" onClick={addQuestion} variant="default" size="sm">
									<Plus className="mr-2 h-3 w-3" />
									{t("Savol qo'shish")}
								</Button>
							</div>
						)}

						{questions.map((question, questionIndex) => {
							const handleRemoveQuestion = () => removeQuestion(questionIndex);
							return (
								<IELTSQuestionCard
									key={question.id}
									sectionIndex={sectionIndex}
									groupIndex={groupIndex}
									questionIndex={questionIndex}
									remove={handleRemoveQuestion}
								/>
							);
						})}

						{/* Bottom Add Question Button */}
						{questions.length > 0 && (
							<div className="flex justify-center pt-2">
								<Button type="button" onClick={addQuestion} variant="outline" size="sm">
									<Plus className="mr-2 h-3 w-3" />
									{t("Savol qo'shish")}
								</Button>
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
}

export const QuestionGroupCard = memo(QuestionGroupCardComponent);
