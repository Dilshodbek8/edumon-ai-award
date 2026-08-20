import {
	Button,
	cn,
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
	Checkbox,
	Input,
} from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import { Trash2, Plus } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import {
	GeneralQuestionType,
	type GeneralTestFormSchemaType,
} from '@esm-front/shared/schema';

interface GeneralQuestionCardProps {
	questionIndex: number;
	remove: () => void;
	/** Newly AI-generated, not-yet-saved question — gets highlighted. */
	isNew?: boolean;
}

export function GeneralQuestionCard({
	questionIndex,
	remove,
	isNew = false,
}: GeneralQuestionCardProps) {
	const { t } = useTranslation();
	const { userData } = useTestContext();

	const form = useFormContext<GeneralTestFormSchemaType>();
	const { control, formState } = form;

	const basePath = `questions.${questionIndex}` as const;

	const questionType = form.watch(`${basePath}.question_type` as any);
	const questionNumber = form.watch(`${basePath}.question_number` as any);

	// Manage test_variants for multiple choice questions
	const {
		fields: variants,
		append: appendVariant,
		remove: removeVariant,
	} = useFieldArray({
		control,
		name: `${basePath}.test_variants` as any,
	});

	const isMultiSelect = questionType === GeneralQuestionType.MULTIPLE_CHOICE;
	const isFillInBlank = questionType === GeneralQuestionType.FILL_IN_BLANK;
	const isChoiceQuestion =
		questionType === GeneralQuestionType.SINGLE_CHOICE ||
		questionType === GeneralQuestionType.MULTIPLE_CHOICE;

	const addVariant = () => {
		appendVariant({
			name: '',
			is_correct: false,
		});
	};

	const handleCorrectAnswerChange = (variantIndex: number, checked: boolean) => {
		if (!isMultiSelect && checked) {
			// For single select, uncheck all other options
			variants.forEach((_, idx) => {
				if (idx !== variantIndex) {
					form.setValue(`${basePath}.test_variants.${idx}.is_correct` as any, false);
				}
			});
		}
		form.setValue(
			`${basePath}.test_variants.${variantIndex}.is_correct` as any,
			checked,
		);
	};

	// Manage blanks for fill-in-blank questions
	const {
		fields: blanks,
		append: appendBlank,
		remove: removeBlank,
	} = useFieldArray({
		control,
		name: `${basePath}.question_config.blanks` as any,
	});

	const addBlank = () => {
		appendBlank({
			id: `blank-${Date.now()}`,
			position: blanks.length,
			correctAnswers: [''],
			caseSensitive: false,
		});
	};

	return (
		<div
			className={cn(
				'rounded-lg border bg-white p-4 shadow-sm transition-colors',
				isNew && 'border-l-4 border-l-primary',
			)}
		>
			{/* Question Header */}
			<div className="mb-3 flex items-center justify-between">
				<h6 className="flex items-center font-medium text-sm">
					{t('Savol')} #{questionNumber}
					{isNew && (
						<span className="ml-2 inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-[10px] text-primary uppercase tracking-wide">
							{t('Yangi')}
						</span>
					)}
				</h6>
				<div className="flex items-center gap-2">
					{/* Question Type Selector */}
					<FormField
						control={control}
						name={`${basePath}.question_type` as any}
						render={({ field }) => (
							<FormItem className="w-auto">
								<Select onValueChange={field.onChange} value={field.value}>
									<FormControl>
										<SelectTrigger className="w-[180px] h-8">
											<SelectValue placeholder={t('Savol turini tanlang')} />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										<SelectItem value={GeneralQuestionType.SINGLE_CHOICE}>
											{t('Bir tanlov')}
										</SelectItem>
										<SelectItem value={GeneralQuestionType.MULTIPLE_CHOICE}>
											{t("Ko'p tanlov")}
										</SelectItem>
										<SelectItem value={GeneralQuestionType.FILL_IN_BLANK}>
											{t("Bo'sh joyni to'ldirish")}
										</SelectItem>
									</SelectContent>
								</Select>
								<FormMessage />
							</FormItem>
						)}
					/>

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

			{/* Question Text */}
			<div className="mb-4">
				<FormLabel className="mb-2 block text-xs">
					{t('Savol matni')} <span className="text-red-500">*</span>
				</FormLabel>
				<FormField
					control={control}
					name={`${basePath}.question_text` as any}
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
									showBlankConverter={isFillInBlank}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			{/* Choice Questions - Answer Options */}
			{isChoiceQuestion && (
				<div className="space-y-3">
					<div className="flex items-center justify-between">
						<FormLabel className="text-xs">
							{isMultiSelect
								? t('Javob variantlari (bir nechta tanlov)')
								: t('Javob variantlari (bitta tanlov)')}
						</FormLabel>
						<Button
							type="button"
							onClick={addVariant}
							variant="outline"
							size="sm"
							className="h-7"
						>
							<Plus className="mr-1 h-3 w-3" />
							{t("Variant qo'shish")}
						</Button>
					</div>

					{variants.length === 0 && (
						<div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3 text-center">
							<p className="mb-2 text-gray-600 text-xs">
								{t("Hali javob variantlari yo'q")}
							</p>
							<Button
								type="button"
								onClick={addVariant}
								variant="default"
								size="sm"
								className="h-7"
							>
								<Plus className="mr-1 h-3 w-3" />
								{t("Variant qo'shish")}
							</Button>
						</div>
					)}

					{variants.map((variant, variantIndex) => {
						const isCorrect = form.watch(
							`${basePath}.test_variants.${variantIndex}.is_correct` as any,
						);

						return (
							<div
								key={variant.id}
								className={`rounded-lg border p-3 ${
									isCorrect
										? 'border-green-300 bg-green-50'
										: 'border-gray-200 bg-gray-50'
								}`}
							>
								<div className="mb-2 flex items-center justify-between">
									<div className="flex items-center gap-2">
										<span className="font-medium text-xs">
											{String.fromCharCode(65 + variantIndex)})
										</span>
										<FormField
											control={control}
											name={`${basePath}.test_variants.${variantIndex}.is_correct` as any}
											render={({ field }) => (
												<FormItem className="flex items-center space-x-2 space-y-0">
													<FormControl>
														<Checkbox
															checked={field.value}
															onCheckedChange={(checked) =>
																handleCorrectAnswerChange(variantIndex, checked as boolean)
															}
														/>
													</FormControl>
													<FormLabel className="cursor-pointer text-xs font-normal">
														{t("To'g'ri javob")}
													</FormLabel>
												</FormItem>
											)}
										/>
									</div>
									<Button
										type="button"
										size="icon"
										variant="ghost"
										onClick={() => removeVariant(variantIndex)}
										className="h-6 w-6 text-red-600 hover:text-red-700"
									>
										<Trash2 className="h-3 w-3" />
									</Button>
								</div>

								<FormField
									control={control}
									name={`${basePath}.test_variants.${variantIndex}.name` as any}
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<MinimalTiptapEditor
													{...field}
													organizationId={userData?.active_org_id}
													className="min-h-20 w-full rounded-xl"
													editorContentClassName="overflow-auto h-full flex grow"
													placeholder={t('Variant matnini kiriting')}
													editorClassName="focus:outline-none px-3 py-2 h-full grow text-xs"
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
						);
					})}

					{/* Bottom Add Variant Button */}
					{variants.length > 0 && (
						<div className="flex justify-center pt-2">
							<Button
								type="button"
								onClick={addVariant}
								variant="outline"
								size="sm"
								className="h-7"
							>
								<Plus className="mr-1 h-3 w-3" />
								{t("Variant qo'shish")}
							</Button>
						</div>
					)}

					{isMultiSelect && variants.length > 0 && (
						<p className="text-muted-foreground text-xs">
							{t("Bir nechta to'g'ri javobni belgilashingiz mumkin")}
						</p>
					)}

					{!isMultiSelect && variants.length > 0 && (
						<p className="text-muted-foreground text-xs">
							{t("Faqat bitta to'g'ri javobni belgilang")}
						</p>
					)}

					{/* Display validation error for test_variants */}
					{formState.errors?.questions?.[questionIndex]?.test_variants && (
						<p className="text-destructive text-xs font-medium">
							{String(
								(formState.errors.questions[questionIndex].test_variants as any)
									?.message || t("Kamida bitta to'g'ri javob belgilanishi kerak"),
							)}
						</p>
					)}
				</div>
			)}

			{/* Fill in Blank Questions */}
			{isFillInBlank && (
				<div className="space-y-3">
					<div className="flex items-center justify-between">
						<FormLabel className="text-xs">
							{t("Bo'sh joylar va to'g'ri javoblar")}
						</FormLabel>
						<Button
							type="button"
							onClick={addBlank}
							variant="outline"
							size="sm"
							className="h-7"
						>
							<Plus className="mr-1 h-3 w-3" />
							{t("Bo'sh joy qo'shish")}
						</Button>
					</div>

					{blanks.length === 0 && (
						<div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3 text-center">
							<p className="mb-2 text-gray-600 text-xs">
								{t("Hali bo'sh joylar yo'q")}
							</p>
							<Button
								type="button"
								onClick={addBlank}
								variant="default"
								size="sm"
								className="h-7"
							>
								<Plus className="mr-1 h-3 w-3" />
								{t("Bo'sh joy qo'shish")}
							</Button>
						</div>
					)}

					{blanks.map((blank, blankIndex) => {
						const blankData = form.watch(
							`${basePath}.question_config.blanks.${blankIndex}` as any,
						);
						const correctAnswers: string[] = blankData?.correctAnswers || [''];

						return (
							<div key={blank.id} className="rounded-lg border bg-white p-3">
								<div className="mb-3 flex items-center justify-between">
									<h6 className="font-medium text-xs">
										{t("Bo'sh joy")} #{blankIndex + 1}
									</h6>
									<Button
										type="button"
										size="icon"
										variant="ghost"
										onClick={() => removeBlank(blankIndex)}
										className="h-6 w-6 text-red-600 hover:text-red-700"
									>
										<Trash2 className="h-3 w-3" />
									</Button>
								</div>

								{/* Case Sensitive Toggle */}
								<div className="mb-3 flex items-center space-x-2">
									<Checkbox
										id={`case-sensitive-general-${questionIndex}-${blankIndex}`}
										checked={blankData?.caseSensitive || false}
										onCheckedChange={(checked) =>
											form.setValue(
												`${basePath}.question_config.blanks.${blankIndex}.caseSensitive` as any,
												checked as boolean,
											)
										}
									/>
									<label
										htmlFor={`case-sensitive-general-${questionIndex}-${blankIndex}`}
										className="cursor-pointer text-xs leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
									>
										{t('Katta-kichik harflarni farqlash')}
									</label>
								</div>

								{/* Correct Answers */}
								<div className="space-y-2">
									<div className="flex items-center justify-between">
										<label className="text-xs font-medium">{t("To'g'ri javoblar")}</label>
										<Button
											type="button"
											onClick={() => {
												const newAnswers = [...correctAnswers, ''];
												form.setValue(
													`${basePath}.question_config.blanks.${blankIndex}.correctAnswers` as any,
													newAnswers,
												);
											}}
											variant="ghost"
											size="sm"
											className="h-6"
										>
											<Plus className="mr-1 h-3 w-3" />
											{t("Javob qo'shish")}
										</Button>
									</div>

									{correctAnswers.map((answer: string, answerIndex: number) => (
										<div key={answerIndex} className="flex items-center gap-2">
											<Input
												value={answer}
												onChange={(e) => {
													const newAnswers = [...correctAnswers];
													newAnswers[answerIndex] = e.target.value;
													form.setValue(
														`${basePath}.question_config.blanks.${blankIndex}.correctAnswers` as any,
														newAnswers,
													);
												}}
												placeholder={t("To'g'ri javobni kiriting")}
												className="h-8 text-xs"
											/>
											{correctAnswers.length > 1 && (
												<Button
													type="button"
													size="icon"
													variant="ghost"
													onClick={() => {
														const newAnswers = correctAnswers.filter(
															(_: string, i: number) => i !== answerIndex,
														);
														form.setValue(
															`${basePath}.question_config.blanks.${blankIndex}.correctAnswers` as any,
															newAnswers.length > 0 ? newAnswers : [''],
														);
													}}
													className="h-6 w-6 text-red-600 hover:text-red-700"
												>
													<Trash2 className="h-3 w-3" />
												</Button>
											)}
										</div>
									))}
								</div>
							</div>
						);
					})}

					{/* Bottom Add Blank Button */}
					{blanks.length > 0 && (
						<div className="flex justify-center pt-2">
							<Button
								type="button"
								onClick={addBlank}
								variant="outline"
								size="sm"
								className="h-7"
							>
								<Plus className="mr-1 h-3 w-3" />
								{t("Bo'sh joy qo'shish")}
							</Button>
						</div>
					)}
				</div>
			)}
		</div>
	);
}
