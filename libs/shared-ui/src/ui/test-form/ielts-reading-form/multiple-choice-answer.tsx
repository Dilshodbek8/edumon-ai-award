import {
	Button,
	Checkbox,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	MinimalTiptapEditor,
} from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import { Plus, Trash2 } from 'lucide-react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { IELTSReadingTestFormSchemaType } from '@esm-front/shared/schema';
import { IELTSReadingQuestionType } from '@esm-front/shared/schema';
import { GeneralQuestionType } from '@esm-front/shared/schema';

interface MultipleChoiceAnswerProps {
	sectionIndex: number;
	groupIndex: number;
	questionIndex: number;
}

export function MultipleChoiceAnswer({
	sectionIndex,
	groupIndex,
	questionIndex,
}: MultipleChoiceAnswerProps) {
	const { t } = useTranslation();
	const { userData } = useTestContext();
	const form = useFormContext<IELTSReadingTestFormSchemaType>();
	const { control, formState } = form;

	const basePath = `sections.${sectionIndex}.question_groups.${groupIndex}.questions.${questionIndex}`;

	// Manage test_variants for backward compatibility with general test
	const {
		fields: variants,
		append: appendVariant,
		remove: removeVariant,
	} = useFieldArray({
		control,
		name: `${basePath}.test_variants` as any,
	});

	const questionType = form.watch(
		`sections.${sectionIndex}.question_groups.${groupIndex}.question_type`,
	) as string;

	// Support both Reading and Listening question types using pattern matching
	const isMultiSelect =
		questionType === IELTSReadingQuestionType.READING_MULTIPLE_CHOICE_MULTI ||
		questionType === GeneralQuestionType.MULTIPLE_CHOICE ||
		(questionType && questionType.includes('MULTIPLE_CHOICE_MULTI'));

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

	return (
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
							isCorrect ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'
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
			{formState.errors?.sections?.[sectionIndex]?.question_groups?.[groupIndex]
				?.questions?.[questionIndex]?.test_variants && (
				<p className="text-destructive text-xs font-medium">
					{String(
						(
							formState.errors.sections[sectionIndex].question_groups[groupIndex]
								.questions[questionIndex].test_variants as any
						)?.message || t("Kamida bitta to'g'ri javob belgilanishi kerak"),
					)}
				</p>
			)}
		</div>
	);
}
