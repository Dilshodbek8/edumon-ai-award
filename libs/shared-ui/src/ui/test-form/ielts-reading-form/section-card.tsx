import {
	Alert,
	AlertDescription,
	AlertTitle,
	Button,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	MinimalTiptapEditor,
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
	validateHeadingMarkers,
} from '@esm-front/shared-ui';
import { useTestControllerGetSectionById } from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import { useTestContext } from '@esm-front/shared/hooks';
import {
	AlertCircle,
	AlertTriangle,
	BookOpen,
	CheckCircle,
	ChevronDown,
	ChevronUp,
	Download,
	Info,
	Loader2,
	Plus,
	Trash2,
} from 'lucide-react';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { getDifficultyLevelOptions } from '@esm-front/shared/schema';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';
import { IELTSReadingQuestionType } from '@esm-front/shared/schema';
import { useDuplicateSectionTitleCheck } from '@esm-front/shared/hooks';
import { QuestionGroupCard } from './question-group-card';

interface SectionCardProps {
	sectionIndex: number;
	remove: () => void;
	skillType?: 'READING' | 'LISTENING' | 'WRITING' | 'SPEAKING';
}

function SectionCardComponent({ sectionIndex, remove }: SectionCardProps) {
	const { t } = useTranslation();
	const { userData } = useTestContext();
	const [testId] = useQueryState('testId', parseAsString);

	const form = useFormContext<IELTSTestFormSchemaType>();
	const { control } = form;

	// Check if this is a new section (no ID means it's just created)
	const sectionId = form.watch(`sections.${sectionIndex}.id`);
	const isNewSection = !sectionId;

	// Duplicate section title check
	const { isChecking, duplicateData, checkTitle, clearDuplicate } =
		useDuplicateSectionTitleCheck({
			skillType: 'READING',
			excludeTestId: testId as string | undefined,
		});

	// Import section mutation
	const { mutateAsync: getSectionById, isPending: isImporting } =
		useTestControllerGetSectionById();

	// Start expanded if it's a new section OR the first section, otherwise collapsed for better performance
	const [isExpanded, setIsExpanded] = useState(
		isNewSection || sectionIndex === 0,
	);

	// State for controlled number inputs - initialize from form values
	const [partNumberLocal, setPartNumberLocal] = useState<string>(() => {
		const value = form.getValues(`sections.${sectionIndex}.part_number`);
		return value?.toString() || '';
	});
	const [timeLimitLocal, setTimeLimitLocal] = useState<string>(() => {
		const value = form.getValues(`sections.${sectionIndex}.time_limit_minutes`);
		return value?.toString() || '';
	});

	// Manage question groups within this section
	const {
		fields: questionGroups,
		append,
		remove: removeGroup,
	} = useFieldArray({
		control,
		name: `sections.${sectionIndex}.question_groups`,
	});

	const addQuestionGroup = useCallback(() => {
		// Find the maximum order_number to ensure correct ordering
		const maxOrderNumber = questionGroups.reduce((max, group) => {
			const currentOrderNumber = form.getValues(
				`sections.${sectionIndex}.question_groups.${questionGroups.indexOf(group)}.order_number`,
			);
			return Math.max(max, currentOrderNumber || 0);
		}, 0);

		// Find the next available question number by looking at the last group's end number
		let nextQuestionNumber = 1;
		if (questionGroups.length > 0) {
			// Get the last group's end number
			const lastGroupIndex = questionGroups.length - 1;
			const lastEndNum = form.getValues(
				`sections.${sectionIndex}.question_groups.${lastGroupIndex}.question_number_end`,
			);
			if (lastEndNum !== undefined) {
				nextQuestionNumber = lastEndNum + 1;
			}
		}

		append({
			question_type: 'READING_MULTIPLE_CHOICE_SINGLE' as const,
			question_number_start: nextQuestionNumber,
			question_number_end: nextQuestionNumber,
			instruction: '',
			points: 1,
			order_number: maxOrderNumber + 1,
			questions: [],
		});
	}, [questionGroups, form, sectionIndex, append]);

	const sectionTitle = form.watch(`sections.${sectionIndex}.title`);
	const partNumber = form.watch(`sections.${sectionIndex}.part_number`);

	// Check for duplicate title when it changes
	useEffect(() => {
		if (sectionTitle) {
			checkTitle(sectionTitle);
		}
	}, [sectionTitle, checkTitle]);

	// Memoize difficulty options to prevent recreation on every render
	const difficultyOptions = useMemo(() => getDifficultyLevelOptions(t), [t]);

	// Handle importing an existing section
	const handleImportSection = useCallback(
		async (existingSectionId: string) => {
			try {
				const sectionData = await getSectionById({
					data: { section_id: existingSectionId },
				});
				if (sectionData) {
					const setValueOptions = {
						shouldDirty: true,
						shouldTouch: true,
						shouldValidate: true,
					};

					// Update current section with imported data
					form.setValue(
						`sections.${sectionIndex}.title`,
						sectionData.title,
						setValueOptions,
					);
					form.setValue(
						`sections.${sectionIndex}.content`,
						sectionData.content,
						setValueOptions,
					);
					form.setValue(
						`sections.${sectionIndex}.part_number`,
						sectionData.part_number,
						setValueOptions,
					);
					if (
						sectionData.time_limit_minutes !== null &&
						sectionData.time_limit_minutes !== undefined
					) {
						form.setValue(
							`sections.${sectionIndex}.time_limit_minutes`,
							sectionData.time_limit_minutes,
							setValueOptions,
						);
					}
					form.setValue(
						`sections.${sectionIndex}.difficulty`,
						sectionData.difficulty as 'EASY' | 'MEDIUM' | 'HARD',
						setValueOptions,
					);

					// Update local state for controlled inputs
					setPartNumberLocal(sectionData.part_number?.toString() || '');
					setTimeLimitLocal(sectionData.time_limit_minutes?.toString() || '');

					// Import question groups with questions
					if (
						sectionData.question_groups &&
						sectionData.question_groups.length > 0
					) {
						const mappedGroups = sectionData.question_groups.map((group) => ({
							question_type: group.question_type,
							question_number_start: group.question_number_start,
							question_number_end: group.question_number_end,
							instruction: group.instruction || '',
							question_text: group.question_text || undefined,
							context: group.context || undefined,
							shared_options: group.shared_options || undefined,
							points: group.points || 1,
							order_number: group.order_number,
							explanation: group.explanation || undefined,
							from_passage: group.from_passage || undefined,
							questions:
								group.questions?.map((q) => ({
									question_text: q.question_text || '',
									photo_id: q.photo_id || undefined,
									points: q.points || 1,
									question_type: q.question_type,
									difficulty_level: q.difficulty_level as 'EASY' | 'MEDIUM' | 'HARD',
									explanation: q.explanation || undefined,
									tags: q.tags || [],
									question_config: q.question_config || {},
									question_number: q.question_number ?? 1,
									title: q.title || undefined,
									from_passage: q.from_passage || undefined,
								})) || [],
						}));
						// eslint-disable-next-line @typescript-eslint/no-explicit-any
						form.setValue(
							`sections.${sectionIndex}.question_groups`,
							mappedGroups as any,
							setValueOptions,
						);
					}

					// Clear duplicate warning after successful import
					clearDuplicate();
				}
			} catch (error) {
				console.error('Failed to import section:', error);
			}
		},
		[form, sectionIndex, getSectionById, clearDuplicate],
	);

	return (
		<div className="overflow-hidden rounded-lg border-2 border-blue-200 bg-blue-50">
			{/* Section Header */}
			<div className="flex items-center justify-between rounded-t-lg bg-blue-100 p-4">
				<div className="flex items-center gap-3">
					<BookOpen className="h-5 w-5 text-blue-600" />
					<h3 className="font-semibold text-blue-900">
						Part {partNumber}: {sectionTitle || t("Nomsiz bo'lim")}
					</h3>
				</div>
				<div className="flex items-center gap-2">
					<Button
						type="button"
						size="icon"
						variant="ghost"
						onClick={() => setIsExpanded(!isExpanded)}
						aria-label={isExpanded ? t('Yopish') : t('Ochish')}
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
						aria-label={t("Bo'limni o'chirish")}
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
						<div className="space-y-2">
							<FormInput
								name={`sections.${sectionIndex}.title`}
								placeholder={t("Bo'lim nomini kiriting")}
								label={t("Bo'lim nomi")}
								control={control}
								isRequired
							/>
							{/* Duplicate check indicator */}
							{isChecking && (
								<div className="flex items-center gap-2 text-muted-foreground text-sm">
									<Loader2 className="h-3 w-3 animate-spin" />
									{t('Tekshirilmoqda...')}
								</div>
							)}
						</div>

						<FormField
							control={control}
							name={`sections.${sectionIndex}.part_number`}
							render={({ field: { value, onChange, ...field } }) => (
								<FormItem>
									<FormLabel>
										{t('Qism raqami')} <span className="text-red-500">*</span>
									</FormLabel>
									<FormControl>
										<input
											{...field}
											type="number"
											placeholder="1"
											value={partNumberLocal}
											onChange={(e) => {
												const newValue = e.target.value;
												setPartNumberLocal(newValue);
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

					<div className="grid gap-4 md:grid-cols-2">
						<FormField
							control={control}
							name={`sections.${sectionIndex}.time_limit_minutes`}
							render={({ field: { value, onChange, ...field } }) => (
								<FormItem>
									<FormLabel>
										{t('Vaqt chegarasi (daqiqa)')} <span className="text-red-500">*</span>
									</FormLabel>
									<FormControl>
										<input
											{...field}
											type="number"
											placeholder="20"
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
											className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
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
									<FormLabel>{t('Qiyinlik darajasi')}</FormLabel>
									<Select onValueChange={field.onChange} value={field.value}>
										<FormControl>
											<SelectTrigger>
												<SelectValue placeholder={t('Qiyinlik darajasini tanlang')} />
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

					{/* Duplicate Section Title Warning */}
					{duplicateData?.isDuplicate && (
						<Alert variant="destructive" className="border-amber-500 bg-amber-50">
							<AlertTriangle className="h-4 w-4 text-amber-600" />
							<AlertTitle className="text-amber-800">
								{t("Bu nomdagi bo'lim allaqachon mavjud!")}
							</AlertTitle>
							<AlertDescription className="text-amber-700">
								<p className="mb-2">
									{t(
										"Quyidagi testlarda shu nomdagi bo'lim topildi. Davom etishingiz mumkin yoki mavjud bo'limni import qilishingiz mumkin.",
									)}
								</p>
								<ul className="space-y-2">
									{duplicateData.existingSections.map((section) => (
										<li
											key={section.id}
											className="flex items-center justify-between gap-2 p-2 bg-white rounded border border-amber-200"
										>
											<div className="flex items-center gap-2">
												<span className="font-medium text-sm">{section.test_name}</span>
												{section.isPublic && !section.isOwnBranch && (
													<span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
														{t('Ommaviy')}
													</span>
												)}
												{section.isOwnBranch && (
													<span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
														{t('Sizning filialingiz')}
													</span>
												)}
											</div>
											<Button
												type="button"
												size="sm"
												variant="outline"
												onClick={() => handleImportSection(section.id)}
												disabled={isImporting}
												className="text-amber-700 border-amber-300 hover:bg-amber-100"
											>
												{isImporting ? (
													<Loader2 className="h-3 w-3 animate-spin mr-1" />
												) : (
													<Download className="h-3 w-3 mr-1" />
												)}
												{t('Import')}
											</Button>
										</li>
									))}
								</ul>
							</AlertDescription>
						</Alert>
					)}

					{/* Passage Content */}
					<div>
						<FormLabel className="mb-2 block">
							{t('Matn (Passage)')} <span className="text-red-500">*</span>
						</FormLabel>
						<FormField
							control={control}
							name={`sections.${sectionIndex}.content`}
							render={({ field }) => {
								// Check if there's a MATCHING_HEADINGS question group
								const questionGroups =
									form.watch(`sections.${sectionIndex}.question_groups`) || [];
								const hasMatchingHeadings = questionGroups.some(
									(group: any) =>
										group.question_type ===
										IELTSReadingQuestionType.READING_MATCHING_HEADINGS,
								);

								return (
									<FormItem>
										<FormControl>
											<MinimalTiptapEditor
												{...field}
												organizationId={userData?.active_org_id}
												className="min-h-96 w-full rounded-xl"
												editorContentClassName="overflow-auto h-full flex grow"
												placeholder={t(
													'IELTS Reading matnini kiriting. Paragraflarni A, B, C harflari bilan belgilang.',
												)}
												editorClassName="focus:outline-none px-5 py-4 h-full grow"
												showHeadingMarker={hasMatchingHeadings}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>
					</div>

					{/* MATCHING_HEADINGS Validation Display */}
					{(() => {
						const questionGroups =
							form.watch(`sections.${sectionIndex}.question_groups`) || [];
						const matchingHeadingsGroup = questionGroups.find(
							(group: any) =>
								group.question_type ===
								IELTSReadingQuestionType.READING_MATCHING_HEADINGS,
						);

						if (!matchingHeadingsGroup) return null;

						const sectionContent = form.watch(`sections.${sectionIndex}.content`);
						const validation = validateHeadingMarkers(
							sectionContent || '',
							matchingHeadingsGroup.questions?.length || 0,
						);

						return (
							<div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
								<div className="flex items-start gap-2">
									<Info className="w-5 h-5 text-blue-600 mt-0.5" />
									<div className="flex-1">
										<p className="text-sm font-semibold text-blue-900">
											Matching Headings Format
										</p>
										<p className="text-xs text-blue-800 mt-1">
											Mark paragraphs in the passage using:{' '}
											<code className="bg-blue-100 px-1 rounded">[HEADING: A]</code>,{' '}
											<code className="bg-blue-100 px-1 rounded">[HEADING: B]</code>, etc.
										</p>

										{validation.valid ? (
											<div className="mt-2 flex items-center gap-2 text-green-700">
												<CheckCircle className="w-4 h-4" />
												<span className="text-xs">
													✓ Found {validation.markers?.length} paragraph markers (matches{' '}
													{matchingHeadingsGroup.questions?.length} questions)
												</span>
											</div>
										) : (
											<div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
												<div className="flex items-center gap-2 text-red-700">
													<AlertCircle className="w-4 h-4" />
													<span className="text-xs font-semibold">Validation Error</span>
												</div>
												<p className="text-xs text-red-600 mt-1">{validation.message}</p>
											</div>
										)}

										{validation.markers && validation.markers.length > 0 && (
											<div className="mt-2">
												<p className="text-xs text-blue-700 font-medium">
													Detected paragraphs:
												</p>
												<div className="flex flex-wrap gap-1 mt-1">
													{validation.markers.map((marker) => (
														<span
															key={marker.label}
															className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded"
														>
															{marker.label}
														</span>
													))}
												</div>
											</div>
										)}
									</div>
								</div>
							</div>
						);
					})()}

					{/* Question Groups */}
					<div className="mt-6 space-y-4">
						<div className="flex items-center justify-between">
							<h4 className="font-semibold text-base">{t('Savol guruhlari')}</h4>
							<Button
								type="button"
								onClick={addQuestionGroup}
								variant="outline"
								size="sm"
							>
								<Plus className="mr-2 h-4 w-4" />
								{t("Guruh qo'shish")}
							</Button>
						</div>

						{questionGroups.length === 0 && (
							<div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center">
								<p className="mb-3 text-gray-600 text-sm">
									{t("Bu bo'limda hali savol guruhlari yo'q")}
								</p>
								<Button
									type="button"
									onClick={addQuestionGroup}
									variant="default"
									size="sm"
								>
									<Plus className="mr-2 h-4 w-4" />
									{t("Birinchi guruhni qo'shish")}
								</Button>
							</div>
						)}

						{questionGroups.map((group, groupIndex) => {
							const handleRemoveGroup = () => removeGroup(groupIndex);
							return (
								<QuestionGroupCard
									key={group.id}
									sectionIndex={sectionIndex}
									groupIndex={groupIndex}
									remove={handleRemoveGroup}
								/>
							);
						})}

						{/* Bottom Add Question Group Button */}
						{questionGroups.length > 0 && (
							<div className="flex justify-center pt-2">
								<Button
									type="button"
									onClick={addQuestionGroup}
									variant="outline"
									size="sm"
								>
									<Plus className="mr-2 h-4 w-4" />
									{t("Guruh qo'shish")}
								</Button>
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
}

export const SectionCard = memo(SectionCardComponent);
