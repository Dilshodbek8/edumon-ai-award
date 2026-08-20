import {
	Button,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	MinimalTiptapEditor,
	RadioGroup,
	RadioGroupItem,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import { Link2, Trash2 } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { GeneralQuestionType } from '@esm-front/shared/schema';
import { IELTSReadingQuestionType } from '@esm-front/shared/schema';
import { MatchingInformationAnswer } from './matching-information-answer';
import { MultipleChoiceAnswer } from './multiple-choice-answer';
import { SummaryBlankAnswer } from './summary-blank-answer';
import { TextCompletionAnswer } from './text-completion-answer';

interface IELTSQuestionCardProps {
	sectionIndex: number;
	groupIndex: number;
	questionIndex: number;
	remove: () => void;
	/** Hide IELTS-specific fields like "from_passage" and "explanation" for General tests */
	hideIELTSFields?: boolean;
}

export function IELTSQuestionCard({
	sectionIndex,
	groupIndex,
	questionIndex,
	remove,
	hideIELTSFields = false,
}: IELTSQuestionCardProps) {
	const { t } = useTranslation();
	const { userData } = useTestContext();

	const form = useFormContext();
	const { control } = form;

	const questionType = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_type`,
	) as string;
	const questionNumber = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}.question_number`,
	);
	const linkedQuestionId = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}.linked_question_id`,
	);

	// Get all questions in this group for linking options
	const questions =
		form.watch(
			`sections.${sectionIndex}.question_groups.${groupIndex}.questions`,
		) || [];

	// For linking: get all previous questions in this group (no need to filter by ID)
	// This allows linking even before saving the test
	const linkableQuestions = questions
		.slice(0, questionIndex)
		.filter((q: any) => {
			// A question is linkable if it has variants (meaning it's not linked to another question)
			const hasVariants = q.test_variants && q.test_variants.length > 0;
			return hasVariants;
		});

	// Use pattern matching to support both READING and LISTENING question types
	const questionTypeStr = questionType as string;

	// Multiple choice types
	const isMultipleChoice =
		questionType === IELTSReadingQuestionType.READING_MULTIPLE_CHOICE_SINGLE ||
		questionType === IELTSReadingQuestionType.READING_MULTIPLE_CHOICE_MULTI ||
		questionType === GeneralQuestionType.SINGLE_CHOICE ||
		questionType === GeneralQuestionType.MULTIPLE_CHOICE ||
		(questionTypeStr &&
			(questionTypeStr.includes('MULTIPLE_CHOICE_SINGLE') ||
				questionTypeStr.includes('MULTIPLE_CHOICE_MULTI')));

	// Multiple choice MULTI types only (for linked question feature)
	const isMultipleChoiceMulti =
		questionType === IELTSReadingQuestionType.READING_MULTIPLE_CHOICE_MULTI ||
		questionType === GeneralQuestionType.MULTIPLE_CHOICE ||
		(questionTypeStr && questionTypeStr.includes('MULTIPLE_CHOICE_MULTI'));

	// FILL_IN_BLANK: multiple blanks per question (uses blanks array)
	const isTextCompletion = questionType === GeneralQuestionType.FILL_IN_BLANK;

	// TRUE/FALSE/NOT GIVEN patterns
	const isTrueFalseNotGiven = questionTypeStr?.includes('TRUE_FALSE_NOT_GIVEN');
	const isYesNoNotGiven = questionTypeStr?.includes('YES_NO_NOT_GIVEN');

	// Completion types - each question IS one blank (uses correctAnswers directly)
	const isSummaryCompletion = questionTypeStr?.includes('SUMMARY_COMPLETION');
	const isNoteCompletion = questionTypeStr?.includes('NOTE_COMPLETION');
	const isFormCompletion = questionTypeStr?.includes('FORM_COMPLETION');
	const isTableCompletion = questionTypeStr?.includes('TABLE_COMPLETION');
	const isSentenceCompletion = questionTypeStr?.includes('SENTENCE_COMPLETION');
	const isFlowChartCompletion = questionTypeStr?.includes(
		'FLOW_CHART_COMPLETION',
	);

	// Matching types - each question selects from shared_options
	const isMatchingInformation = questionTypeStr?.includes(
		'MATCHING_INFORMATION',
	);
	const isMatchingFeatures = questionTypeStr?.includes('MATCHING_FEATURES');
	const isMatchingHeadings = questionTypeStr?.includes('MATCHING_HEADINGS');
	const isMatchingSentenceEndings = questionTypeStr?.includes(
		'MATCHING_SENTENCE_ENDINGS',
	);
	const isMatching =
		questionTypeStr?.includes('LISTENING_MATCHING') &&
		!isMatchingInformation &&
		!isMatchingFeatures &&
		!isMatchingHeadings &&
		!isMatchingSentenceEndings;

	// Labelling types (Listening-specific) - similar to matching
	const isLabelling =
		questionTypeStr?.includes('LABELLING') &&
		!questionTypeStr?.includes('DIAGRAM_LABELLING');

	// Diagram labelling - text input with positioned markers
	const isDiagramLabelling = questionTypeStr?.includes('DIAGRAM_LABELLING');

	// SHORT_ANSWER: text input for short answers
	const isShortAnswer = questionTypeStr?.includes('SHORT_ANSWER');

	return (
		<div className="rounded-lg border bg-gray-50 p-4">
			{/* Question Header */}
			<div className="mb-3 flex items-center justify-between">
				<h6 className="font-medium text-sm">
					{t('Savol')} #{questionNumber}
				</h6>
				<Button
					type="button"
					size="icon"
					variant="ghost"
					onClick={remove}
					className="h-7 w-7 text-red-600 hover:text-red-700"
				>
					<Trash2 className="h-3 w-3" />
				</Button>
			</div>

			{/* Link to Previous Question - Only for Multiple Choice MULTI and when there are previous questions with variants */}
			{isMultipleChoiceMulti &&
				questionIndex > 0 &&
				linkableQuestions.length > 0 && (
					<div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
						<div className="flex items-center gap-2">
							<Link2 className="h-4 w-4 text-blue-600" />
							<FormLabel className="mb-0 text-xs font-medium text-blue-900">
								{t('Oldingi savol bilan ulash (bir xil variantlardan foydalanish)')}
							</FormLabel>
						</div>
						<FormField
							control={control}
							name={`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}.linked_question_id`}
							render={({ field }) => (
								<FormItem className="mt-2">
									<Select
										onValueChange={(value) => {
											field.onChange(value === 'none' ? null : value);
										}}
										value={field.value || 'none'}
									>
										<FormControl>
											<SelectTrigger className="h-8 text-xs">
												<SelectValue placeholder={t('Savolni tanlang')} />
											</SelectTrigger>
										</FormControl>
										<SelectContent>
											<SelectItem value="none">
												{t('Ulashmaslik (alohida variantlar)')}
											</SelectItem>
											{linkableQuestions.map((q: any, idx: number) => (
												<SelectItem
													key={q.id || `q-${idx}`}
													value={q.id || `temp-${q.question_number}`}
												>
													{t('Savol')} #{q.question_number}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									<FormMessage />
								</FormItem>
							)}
						/>
						{linkedQuestionId && (
							<p className="mt-2 text-xs text-blue-700">
								{t('Bu savol ulangan savol variantlaridan foydalanadi')}
							</p>
						)}
					</div>
				)}

			{/* Question Text - Hidden for group-level text types, MATCHING_FEATURES, DIAGRAM_LABELLING, SENTENCE_COMPLETION, MATCHING_HEADINGS & LINKED questions */}
			{!isSummaryCompletion &&
				!isNoteCompletion &&
				!isFormCompletion &&
				!isTableCompletion &&
				!isFlowChartCompletion &&
				!isMatchingHeadings &&
				!isSentenceCompletion &&
				!isMatchingFeatures &&
				!isDiagramLabelling &&
				!linkedQuestionId && (
					<div className="mb-4">
						<FormLabel className="mb-2 block text-xs">
							{t('Savol matni')} <span className="text-red-500">*</span>
						</FormLabel>
						<FormField
							control={control}
							name={`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}.question_text`}
							render={({ field }) => (
								<FormItem>
									<FormControl>
										<MinimalTiptapEditor
											{...field}
											organizationId={userData?.active_org_id}
											className="min-h-28 w-full rounded-xl"
											editorContentClassName="overflow-auto h-full flex grow"
											placeholder={t('Savol matnini kiriting')}
											editorClassName="focus:outline-none px-4 py-3 h-full grow text-sm"
											showBlankConverter={isSentenceCompletion}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
				)}

			{/* Answer Options based on Question Type */}
			{isTrueFalseNotGiven && (
				<div className="mb-4">
					<FormLabel className="mb-2 block text-xs">
						{t("To'g'ri javob")} <span className="text-red-500">*</span>
					</FormLabel>
					<FormField
						control={control}
						name={`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}.question_config.correctAnswer`}
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<RadioGroup
										onValueChange={field.onChange}
										value={field.value}
										className="flex flex-col space-y-2"
									>
										<div className="flex items-center space-x-2">
											<RadioGroupItem
												value="TRUE"
												id={`tfng-true-${sectionIndex}-${groupIndex}-${questionIndex}`}
											/>
											<label
												htmlFor={`tfng-true-${sectionIndex}-${groupIndex}-${questionIndex}`}
												className="cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
											>
												TRUE
											</label>
										</div>
										<div className="flex items-center space-x-2">
											<RadioGroupItem
												value="FALSE"
												id={`tfng-false-${sectionIndex}-${groupIndex}-${questionIndex}`}
											/>
											<label
												htmlFor={`tfng-false-${sectionIndex}-${groupIndex}-${questionIndex}`}
												className="cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
											>
												FALSE
											</label>
										</div>
										<div className="flex items-center space-x-2">
											<RadioGroupItem
												value="NOT GIVEN"
												id={`tfng-ng-${sectionIndex}-${groupIndex}-${questionIndex}`}
											/>
											<label
												htmlFor={`tfng-ng-${sectionIndex}-${groupIndex}-${questionIndex}`}
												className="cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
											>
												NOT GIVEN
											</label>
										</div>
									</RadioGroup>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			)}

			{isYesNoNotGiven && (
				<div className="mb-4">
					<FormLabel className="mb-2 block text-xs">
						{t("To'g'ri javob")} <span className="text-red-500">*</span>
					</FormLabel>
					<FormField
						control={control}
						name={`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}.question_config.correctAnswer`}
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<RadioGroup
										onValueChange={field.onChange}
										value={field.value}
										className="flex flex-col space-y-2"
									>
										<div className="flex items-center space-x-2">
											<RadioGroupItem
												value="YES"
												id={`ynng-yes-${sectionIndex}-${groupIndex}-${questionIndex}`}
											/>
											<label
												htmlFor={`ynng-yes-${sectionIndex}-${groupIndex}-${questionIndex}`}
												className="cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
											>
												YES
											</label>
										</div>
										<div className="flex items-center space-x-2">
											<RadioGroupItem
												value="NO"
												id={`ynng-no-${sectionIndex}-${groupIndex}-${questionIndex}`}
											/>
											<label
												htmlFor={`ynng-no-${sectionIndex}-${groupIndex}-${questionIndex}`}
												className="cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
											>
												NO
											</label>
										</div>
										<div className="flex items-center space-x-2">
											<RadioGroupItem
												value="NOT GIVEN"
												id={`ynng-ng-${sectionIndex}-${groupIndex}-${questionIndex}`}
											/>
											<label
												htmlFor={`ynng-ng-${sectionIndex}-${groupIndex}-${questionIndex}`}
												className="cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
											>
												NOT GIVEN
											</label>
										</div>
									</RadioGroup>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			)}

			{isMultipleChoice && !linkedQuestionId && (
				<MultipleChoiceAnswer
					sectionIndex={sectionIndex}
					groupIndex={groupIndex}
					questionIndex={questionIndex}
				/>
			)}

			{isMultipleChoice && linkedQuestionId && (
				<div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
					<p className="text-xs text-amber-800">
						{t(
							"Bu savol ulangan savolning javob variantlaridan foydalanadi. Javobni belgilash uchun ulangan savolga o'ting.",
						)}
					</p>
				</div>
			)}

			{isTextCompletion && (
				<TextCompletionAnswer
					sectionIndex={sectionIndex}
					groupIndex={groupIndex}
					questionIndex={questionIndex}
				/>
			)}

			{(isSummaryCompletion ||
				isNoteCompletion ||
				isFormCompletion ||
				isTableCompletion ||
				isFlowChartCompletion ||
				isSentenceCompletion ||
				isShortAnswer ||
				isDiagramLabelling) && (
				<SummaryBlankAnswer
					sectionIndex={sectionIndex}
					groupIndex={groupIndex}
					questionIndex={questionIndex}
				/>
			)}

			{(isMatchingInformation ||
				isMatchingFeatures ||
				isMatchingHeadings ||
				isMatchingSentenceEndings ||
				isMatching ||
				isLabelling) && (
				<MatchingInformationAnswer
					sectionIndex={sectionIndex}
					groupIndex={groupIndex}
					questionIndex={questionIndex}
				/>
			)}

			{/* Explanation Field - Only for IELTS tests */}
			{!hideIELTSFields && (
				<div className="mb-4">
					<FormLabel className="mb-2 block text-xs">{t('Tushuntirish')}</FormLabel>
					<FormField
						control={control}
						name={`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}.explanation`}
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<MinimalTiptapEditor
										{...field}
										organizationId={userData?.active_org_id}
										className="min-h-24 w-full rounded-xl"
										editorContentClassName="overflow-auto h-full flex grow"
										placeholder={t("To'g'ri javob uchun tushuntirish")}
										editorClassName="focus:outline-none px-4 py-3 h-full grow text-sm"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			)}

			{/* From Passage Field - Only for IELTS tests */}
			{!hideIELTSFields && (
				<div>
					<FormLabel className="mb-2 block text-xs">
						{t('Matndan iqtibos')}
					</FormLabel>
					<FormField
						control={control}
						name={`sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}.from_passage`}
						render={({ field }) => (
							<FormItem>
								<FormControl>
									<MinimalTiptapEditor
										{...field}
										organizationId={userData?.active_org_id}
										className="min-h-20 w-full rounded-xl"
										editorContentClassName="overflow-auto h-full flex grow"
										placeholder={t('Javobni tasdiqlovchi matn qismi')}
										editorClassName="focus:outline-none px-4 py-3 h-full grow text-sm"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			)}
		</div>
	);
}
