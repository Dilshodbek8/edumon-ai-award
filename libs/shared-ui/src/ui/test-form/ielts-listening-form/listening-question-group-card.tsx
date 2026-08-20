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
} from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import { ChevronDown, ChevronUp, Plus, Trash2, X } from 'lucide-react';
import { useState, memo, useCallback, useEffect, useRef } from 'react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';
import { IELTSListeningQuestionType } from '@esm-front/shared/schema';
import { IELTSQuestionCard } from '../ielts-reading-form/question-card';
import {
	extractDiagramDataFromHTML,
	hasDiagramDataChanged,
	convertDiagramDataToHTML,
} from '../utils/diagram-utils';
import { DiagramUploader } from './diagram-uploader';

interface ListeningQuestionGroupCardProps {
	sectionIndex: number;
	groupIndex: number;
	remove: () => void;
}

function ListeningQuestionGroupCardComponent({
	sectionIndex,
	groupIndex,
	remove,
}: ListeningQuestionGroupCardProps) {
	const { t } = useTranslation();
	const { userData } = useTestContext();

	const form = useFormContext<IELTSTestFormSchemaType>();
	const {
		control,
		formState: { errors },
	} = form;

	// Check if this is a new group
	const groupId = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.id`,
	);
	const isNewGroup = !groupId;

	const [isExpanded, setIsExpanded] = useState(isNewGroup);

	// Track previous diagram data to detect changes
	const previousDiagramDataRef = useRef<any>(null);
	const hasLoadedDiagramRef = useRef(false);

	// Watch for display and diagram logic
	const questionType = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_type`,
	);
	const startNum = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_start`,
	);
	const endNum = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
	);

	// Watch question_text and shared_options for diagram labelling type
	const questionText = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_text`,
	);
	const sharedOptionsData = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.shared_options`,
	);

	// Manage questions within this group (declared early for use in useEffect)
	const {
		fields: questions,
		append,
		remove: removeQuestion,
	} = useFieldArray({
		control,
		name: `sections.${sectionIndex}.question_groups.${groupIndex}.questions`,
	});

	// Manage shared options for MATCHING and LABELLING types
	const {
		fields: sharedOptions,
		append: appendOption,
		remove: removeOption,
	} = useFieldArray({
		control,
		name: `sections.${sectionIndex}.question_groups.${groupIndex}.shared_options`,
	});

	// Load existing diagram data from shared_options (edit mode)
	useEffect(() => {
		const diagramLabellingTypes = [
			IELTSListeningQuestionType.LISTENING_DIAGRAM_LABELLING,
			IELTSListeningQuestionType.LISTENING_PLAN_LABELLING,
			IELTSListeningQuestionType.LISTENING_MAP_LABELLING,
		] as const;
		if (
			!(diagramLabellingTypes as readonly string[]).includes(questionType) ||
			hasLoadedDiagramRef.current ||
			!sharedOptionsData ||
			!Array.isArray(sharedOptionsData) ||
			sharedOptionsData.length === 0
		) {
			return;
		}

		// Check if question_text is empty or doesn't contain diagram data
		const currentQuestionText = questionText || '';
		const hasDiagramInText = currentQuestionText.includes('data-diagram-items');

		if (hasDiagramInText) {
			// Already has diagram data in text, no need to load
			hasLoadedDiagramRef.current = true;
			return;
		}

		// Extract diagram data from shared_options (check if it's DiagramData type)
		const diagramData = sharedOptionsData[0] as any;
		if (diagramData?.imageUrl && diagramData?.diagramItems) {
			// Convert diagram data to HTML format
			const diagramHTML = convertDiagramDataToHTML(diagramData);

			// Set the HTML in the editor
			form.setValue(
				`sections.${sectionIndex}.question_groups.${groupIndex}.question_text`,
				diagramHTML,
			);

			hasLoadedDiagramRef.current = true;
		}
	}, [
		questionType,
		sharedOptionsData,
		questionText,
		form,
		sectionIndex,
		groupIndex,
	]);

	// Store diagram marker data when diagram changes (teacher creates questions manually)
	useEffect(() => {
		const diagramLabellingTypes = [
			IELTSListeningQuestionType.LISTENING_DIAGRAM_LABELLING,
			IELTSListeningQuestionType.LISTENING_PLAN_LABELLING,
			IELTSListeningQuestionType.LISTENING_MAP_LABELLING,
		] as const;
		if (!(diagramLabellingTypes as readonly string[]).includes(questionType)) {
			return;
		}

		// Extract diagram data from HTML
		const diagramData = extractDiagramDataFromHTML(questionText || '');

		// Check if diagram data has changed
		if (!hasDiagramDataChanged(previousDiagramDataRef.current, diagramData)) {
			return;
		}

		previousDiagramDataRef.current = diagramData;

		if (!diagramData || diagramData.diagramItems.length === 0) {
			return;
		}

		// Update shared_options with diagram data
		form.setValue(
			`sections.${sectionIndex}.question_groups.${groupIndex}.shared_options`,
			[diagramData] as any,
		);
	}, [questionType, questionText, form, sectionIndex, groupIndex]);

	// Listening question type options
	const listeningQuestionTypes = [
		{
			value: IELTSListeningQuestionType.LISTENING_MULTIPLE_CHOICE_SINGLE,
			label: t('Bir tanlov (Multiple Choice - Single)'),
		},
		{
			value: IELTSListeningQuestionType.LISTENING_MULTIPLE_CHOICE_MULTI,
			label: t("Ko'p tanlov (Multiple Choice - Multi)"),
		},
		{
			value: IELTSListeningQuestionType.LISTENING_FORM_COMPLETION,
			label: t('Form Completion'),
		},
		{
			value: IELTSListeningQuestionType.LISTENING_TABLE_COMPLETION,
			label: t('Table Completion'),
		},
		{
			value: IELTSListeningQuestionType.LISTENING_NOTE_COMPLETION,
			label: t('Note Completion'),
		},
		{
			value: IELTSListeningQuestionType.LISTENING_SUMMARY_COMPLETION,
			label: t('Summary Completion'),
		},
		{
			value: IELTSListeningQuestionType.LISTENING_SENTENCE_COMPLETION,
			label: t('Sentence Completion'),
		},
		{
			value: IELTSListeningQuestionType.LISTENING_FLOW_CHART_COMPLETION,
			label: t('Flow Chart Completion'),
		},
		{
			value: IELTSListeningQuestionType.LISTENING_PLAN_LABELLING,
			label: t('Plan Labelling'),
		},
		{
			value: IELTSListeningQuestionType.LISTENING_MAP_LABELLING,
			label: t('Map Labelling'),
		},
		{
			value: IELTSListeningQuestionType.LISTENING_DIAGRAM_LABELLING,
			label: t('Diagram Labelling'),
		},

		{
			value: IELTSListeningQuestionType.LISTENING_MATCHING,
			label: t('Matching'),
		},
		{
			value: IELTSListeningQuestionType.LISTENING_SHORT_ANSWER,
			label: t('Short Answer'),
		},
	];

	// Detect question types that need shared options
	const questionTypeStr = questionType as string;
	const isMatching = questionTypeStr?.includes('LISTENING_MATCHING');
	const isLabelling = questionTypeStr?.includes('LABELLING');

	// Get the questions error message
	const questionsError =
		errors?.sections?.[sectionIndex]?.question_groups?.[groupIndex]?.questions
			?.root?.message;

	// State for controlled number inputs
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

	const addQuestion = useCallback(() => {
		// Find the maximum question number in this group, then add 1
		let nextQuestionNumber = startNum;
		if (questions.length > 0) {
			const maxQuestionNumber = Math.max(
				...questions.map((q: any) => q.question_number || startNum),
			);
			nextQuestionNumber = maxQuestionNumber + 1;
		}

		const questionTypeStr = questionType as string;
		const isMultipleChoice =
			questionTypeStr.includes('MULTIPLE_CHOICE_SINGLE') ||
			questionTypeStr.includes('MULTIPLE_CHOICE_MULTI');

		append({
			question_number: nextQuestionNumber,
			question_text: '',
			question_type: questionType,
			points: 1,
			explanation: '',
			from_passage: '',
			// Match Reading behavior: start with empty arrays for multiple choice
			...(isMultipleChoice && {
				test_variants: [],
				question_config: {
					options: [],
				},
			}),
			...(!isMultipleChoice && {
				question_config: {},
			}),
		});

		// Auto-update end number to be the maximum question number
		const newEndNum = Math.max(
			endNum,
			nextQuestionNumber,
			...questions.map((q: any) => q.question_number || startNum),
		);
		form.setValue(
			`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
			newEndNum,
		);
		setEndNumLocal(newEndNum.toString());
	}, [
		questions,
		endNum,
		startNum,
		questionType,
		append,
		form,
		sectionIndex,
		groupIndex,
	]);

	const handleAddLabel = useCallback(() => {
		// Use A, B, C... for label options
		appendOption({
			optionKey: String.fromCharCode(65 + sharedOptions.length), // A, B, C...
			optionText: '',
		});
	}, [sharedOptions.length, appendOption]);

	const getQuestionTypeLabel = (type?: string) => {
		if (!type) return '';
		if (type.includes('MULTIPLE_CHOICE_SINGLE')) return 'Single Choice';
		if (type.includes('MULTIPLE_CHOICE_MULTI')) return 'Multiple Choice';
		return type;
	};

	return (
		<div className="overflow-hidden rounded-lg border-2 border-green-200 bg-green-50">
			{/* Group Header */}
			<div className="flex items-center justify-between rounded-t-lg bg-green-100 p-3">
				<div className="flex items-center gap-2">
					<span className="font-semibold text-green-900 text-sm">
						{t('Questions')} {startNum}-{endNum} •{' '}
						{getQuestionTypeLabel(questionType)}
					</span>
					<span className="rounded-full bg-green-200 px-2 py-0.5 font-semibold text-green-800 text-xs">
						{questions.length} {t('questions')}
					</span>
				</div>
				<div className="flex items-center gap-1">
					<Button
						type="button"
						size="icon"
						variant="ghost"
						onClick={() => setIsExpanded(!isExpanded)}
						className="h-7 w-7"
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
						className="h-7 w-7 text-red-600 hover:text-red-700"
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
											{listeningQuestionTypes.map((option) => (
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
											<Input
												{...field}
												type="number"
												placeholder="1"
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
											<Input
												{...field}
												type="number"
												placeholder="5"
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
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						{/* Instruction */}
						<FormField
							control={control}
							name={`sections.${sectionIndex}.question_groups.${groupIndex}.instruction`}
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("Ko'rsatma")}</FormLabel>
									<FormControl>
										<MinimalTiptapEditor
											{...field}
											organizationId={userData?.active_org_id}
											className="min-h-24 w-full rounded-xl"
											editorContentClassName="overflow-auto h-full flex grow"
											placeholder={t("Ko'rsatma kiriting")}
											editorClassName="focus:outline-none px-5 py-4 h-full grow"
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						{/* Question Text with blanks - for completion types */}
						{(questionType === IELTSListeningQuestionType.LISTENING_FORM_COMPLETION ||
							questionType === IELTSListeningQuestionType.LISTENING_TABLE_COMPLETION ||
							questionType === IELTSListeningQuestionType.LISTENING_NOTE_COMPLETION ||
							questionType ===
								IELTSListeningQuestionType.LISTENING_SUMMARY_COMPLETION ||
							questionType ===
								IELTSListeningQuestionType.LISTENING_FLOW_CHART_COMPLETION ||
							questionType ===
								IELTSListeningQuestionType.LISTENING_SENTENCE_COMPLETION) && (
							<div>
								<FormLabel>
									{questionType === IELTSListeningQuestionType.LISTENING_FORM_COMPLETION
										? t('Form matni')
										: questionType ===
												IELTSListeningQuestionType.LISTENING_TABLE_COMPLETION
											? t('Jadval matni')
											: questionType ===
													IELTSListeningQuestionType.LISTENING_NOTE_COMPLETION
												? t('Notes matni')
												: questionType ===
														IELTSListeningQuestionType.LISTENING_SUMMARY_COMPLETION
													? t('Summary matni')
													: questionType ===
															IELTSListeningQuestionType.LISTENING_FLOW_CHART_COMPLETION
														? t('Flow Chart matni')
														: t("Gaplar (bo'sh joylar bilan)")}{' '}
									<span className="text-red-500">*</span>
								</FormLabel>
								<div className="mb-2 flex items-center gap-2 rounded-md bg-blue-50 px-3 py-2 border border-blue-200">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										width="16"
										height="16"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										className="text-blue-600 flex-shrink-0"
									>
										<path d="M12 20h9" />
										<path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
									</svg>
									<p className="text-xs text-blue-800">
										{t(
											"Matnni yozing va bo'sh joylarni qo'shish uchun muharrir panelidan bo'sh joy qo'shish tugmasini bosing",
										)}
									</p>
								</div>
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
														IELTSListeningQuestionType.LISTENING_FORM_COMPLETION
															? t(
																	"Form matnini kiriting. Bo'sh joylarni ______ bilan belgilang.",
																)
															: questionType ===
																	IELTSListeningQuestionType.LISTENING_TABLE_COMPLETION
																? t("Jadval yarating va bo'sh joylarni ______ bilan belgilang.")
																: questionType ===
																		IELTSListeningQuestionType.LISTENING_NOTE_COMPLETION
																	? t(
																			"Notes matnini kiriting. Bo'sh joylarni ______ bilan belgilang.",
																		)
																	: questionType ===
																			IELTSListeningQuestionType.LISTENING_SUMMARY_COMPLETION
																		? t(
																				"Summary matnini kiriting. Bo'sh joylarni ______ bilan belgilang.",
																			)
																		: questionType ===
																				IELTSListeningQuestionType.LISTENING_FLOW_CHART_COMPLETION
																			? t(
																					"Flow chart matnini kiriting. Bo'sh joylarni ______ bilan belgilang.",
																				)
																			: t(
																					"Gaplarni kiriting. Bo'sh joylarni ______ bilan belgilang.",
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
					</div>

					{/* Diagram/Plan/Map Labelling - Special UI */}
					{(
						[
							IELTSListeningQuestionType.LISTENING_DIAGRAM_LABELLING,
							IELTSListeningQuestionType.LISTENING_PLAN_LABELLING,
							IELTSListeningQuestionType.LISTENING_MAP_LABELLING,
						] as readonly string[]
					).includes(questionType) && (
						<div className="mb-4 space-y-3">
							<FormLabel className="text-sm font-semibold">
								{questionType === IELTSListeningQuestionType.LISTENING_PLAN_LABELLING
									? t('Plan rasmi')
									: questionType === IELTSListeningQuestionType.LISTENING_MAP_LABELLING
										? t('Map rasmi')
										: t('Diagram rasmi')}{' '}
								<span className="text-red-500">*</span>
							</FormLabel>
							<p className="text-xs text-gray-600 mb-2">
								{questionType === IELTSListeningQuestionType.LISTENING_PLAN_LABELLING
									? t(
											"Plan rasmini yuklang va savol raqamlarini joylashtirish uchun rasmni bosing. Bo'sh joylar rasm ustida ko'rsatiladi.",
										)
									: questionType === IELTSListeningQuestionType.LISTENING_MAP_LABELLING
										? t(
												"Map rasmini yuklang va savol raqamlarini joylashtirish uchun rasmni bosing. Bo'sh joylar rasm ustida ko'rsatiladi.",
											)
										: t(
												"Diagram rasmini yuklang va savol raqamlarini joylashtirish uchun rasmni bosing. Bo'sh joylar rasm ustida ko'rsatiladi.",
											)}
							</p>
							<FormField
								control={control}
								name={`sections.${sectionIndex}.question_groups.${groupIndex}.question_text`}
								render={({ field }) => (
									<FormItem>
										<FormControl>
											<DiagramUploader
												value={field.value || ''}
												onChange={field.onChange}
												organizationId={userData?.active_org_id}
												startQuestionNumber={startNum}
												endQuestionNumber={endNum}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					)}

					{/* Shared Options for Labelling and Matching types (except DIAGRAM/PLAN/MAP_LABELLING) */}
					{(isLabelling || isMatching) &&
						!(
							[
								IELTSListeningQuestionType.LISTENING_DIAGRAM_LABELLING,
								IELTSListeningQuestionType.LISTENING_PLAN_LABELLING,
								IELTSListeningQuestionType.LISTENING_MAP_LABELLING,
							] as readonly string[]
						).includes(questionType) && (
							<div className="mb-4 space-y-3">
								<div className="flex items-center justify-between">
									<FormLabel className="text-sm font-semibold">
										{isLabelling
											? t('Label variantlari (A, B, C...)')
											: t('Matching variantlari')}
									</FormLabel>
									<Button
										type="button"
										onClick={handleAddLabel}
										variant="outline"
										size="sm"
									>
										<Plus className="mr-2 h-4 w-4" />
										{t("Variant qo'shish")}
									</Button>
								</div>

								{sharedOptions.length === 0 && (
									<div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4 text-center">
										<p className="mb-2 text-gray-600 text-sm">
											{t('Label variantlari kiritilmagan')}
										</p>
										<Button
											type="button"
											onClick={handleAddLabel}
											variant="default"
											size="sm"
										>
											<Plus className="mr-2 h-4 w-4" />
											{t("Birinchi variantni qo'shish")}
										</Button>
									</div>
								)}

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

										{/* Delete Button */}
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
							</div>
						)}

					{/* Questions List */}
					<div className="space-y-3">
						<div className="flex items-center justify-between">
							<h5 className="font-semibold text-sm">{t('Savollar')}</h5>
							<Button type="button" onClick={addQuestion} variant="outline" size="sm">
								<Plus className="mr-2 h-4 w-4" />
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
							<div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4 text-center">
								<p className="mb-2 text-gray-600 text-sm">
									{t("Bu guruhda hali savollar yo'q")}
								</p>
								<Button type="button" onClick={addQuestion} variant="default" size="sm">
									<Plus className="mr-2 h-4 w-4" />
									{t("Birinchi savolni qo'shish")}
								</Button>
							</div>
						)}

						{questions.map((question, questionIndex) => (
							<IELTSQuestionCard
								key={question.id}
								sectionIndex={sectionIndex}
								groupIndex={groupIndex}
								questionIndex={questionIndex}
								remove={() => removeQuestion(questionIndex)}
							/>
						))}

						{questions.length > 0 && (
							<div className="flex justify-center">
								<Button type="button" onClick={addQuestion} variant="outline" size="sm">
									<Plus className="mr-2 h-4 w-4" />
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

export const ListeningQuestionGroupCard = memo(
	ListeningQuestionGroupCardComponent,
);
