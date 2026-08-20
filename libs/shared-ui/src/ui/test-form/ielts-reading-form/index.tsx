import { Button } from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import { Plus } from 'lucide-react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCallback } from 'react';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';
import { SectionCard } from './section-card';
import { TestFormSkeleton } from '../test-type-selector/test-form-skeleton';

interface IELTSTestFormProps {
	isPending?: boolean;
	isLoadingTest?: boolean;
	skillType?: 'READING' | 'LISTENING' | 'WRITING' | 'SPEAKING';
}

export default function IELTSTestForm({
	isPending = false,
	isLoadingTest = false,
	skillType = 'READING',
}: IELTSTestFormProps) {
	const { t } = useTranslation();
	const { readOnly } = useTestContext();

	const form = useFormContext<IELTSTestFormSchemaType>();
	const {
		control,
		formState: { errors },
	} = form;

	// Manage sections array
	const {
		fields: sections,
		append,
		remove,
	} = useFieldArray({
		control,
		name: 'sections',
	});

	const addSection = useCallback(() => {
		// Calculate the next available question number across all sections
		let nextQuestionNumber = 1;

		// Iterate through all sections and all groups to find the highest question number
		sections.forEach((_, sectionIndex) => {
			const groups =
				form.getValues(`sections.${sectionIndex}.question_groups`) || [];
			groups.forEach((_, groupIndex) => {
				const endNum = form.getValues(
					`sections.${sectionIndex}.question_groups.${groupIndex}.question_number_end`,
				);
				if (endNum !== undefined && endNum >= nextQuestionNumber) {
					nextQuestionNumber = endNum + 1;
				}
			});
		});

		// Default question type based on skill
		const defaultQuestionType =
			skillType === 'READING'
				? 'READING_MULTIPLE_CHOICE_SINGLE'
				: skillType === 'LISTENING'
					? 'LISTENING_MULTIPLE_CHOICE_SINGLE'
					: 'READING_MULTIPLE_CHOICE_SINGLE';

		append({
			title: '',
			part_number: sections.length + 1,
			skill_type: skillType,
			content: '',
			time_limit_minutes: 20,
			difficulty: 'MEDIUM' as const,
			question_groups: [
				{
					question_type: defaultQuestionType as any,
					question_number_start: nextQuestionNumber,
					question_number_end: nextQuestionNumber,
					instruction: '',
					points: 1,
					order_number: 1,
					shared_options: [],
					questions: [],
				},
			],
		});
	}, [append, sections, form, skillType]);

	return (
		<div className="container mx-auto w-full max-w-4xl py-6 pb-28">
			<div className="space-y-4">
				{/* Sections Error - Only show if there's a message (not nested errors) */}
				{errors?.sections?.message && (
					<div className="rounded-lg border border-red-200 bg-red-50 p-4">
						<span className="font-medium text-red-600 text-sm">
							{errors.sections.message}
						</span>
					</div>
				)}

				{/* Sections List */}
				<div className="space-y-4">
					<div className="flex items-center justify-between">
						<h3 className="font-semibold text-lg">{t('Test qismlari')} (Parts)</h3>
						<Button
							type="button"
							onClick={addSection}
							variant="outline"
							size="sm"
							disabled={sections.length >= 3 || isLoadingTest}
						>
							<Plus className="mr-2 h-4 w-4" />
							{t("Bo'lim qo'shish")}
						</Button>
					</div>

					{isLoadingTest ? (
						<TestFormSkeleton variant="ielts" />
					) : (
						<>
							{sections.length === 0 && (
								<div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center">
									<p className="mb-4 text-gray-600">
										{t(
											"Hali bo'limlar yo'q. Birinchi bo'limni qo'shish uchun yuqoridagi tugmani bosing.",
										)}
									</p>
									<Button type="button" onClick={addSection} variant="default">
										<Plus className="mr-2 h-4 w-4" />
										{t("Birinchi bo'limni qo'shish")}
									</Button>
								</div>
							)}

							{sections.map((section, index) => {
								const handleRemoveSection = () => remove(index);
								return (
									<SectionCard
										key={section.id}
										sectionIndex={index}
										remove={handleRemoveSection}
										skillType={skillType}
									/>
								);
							})}

							{/* Bottom Add Section Button */}
							{sections.length > 0 && sections.length < 3 && (
								<div className="flex justify-center pt-2">
									<Button type="button" onClick={addSection} variant="outline" size="sm">
										<Plus className="mr-2 h-4 w-4" />
										{t("Bo'lim qo'shish")}
									</Button>
								</div>
							)}
						</>
					)}
				</div>
			</div>

			{/* Submit Buttons */}
			{!readOnly && (
				<div className="fixed bottom-0 left-0 right-0 z-10 flex h-16 items-center justify-end gap-4 border-t bg-background px-6">
					<Button
						variant="outline"
						type="button"
						onClick={() => form.reset()}
						className="rounded-lg shadow-none hover:bg-background"
					>
						{t('Bekor qilish')}
					</Button>

					<Button type="submit" className="rounded-lg" disabled={isPending}>
						{isPending ? t('Saqlanmoqda...') : t('Saqlash')}
					</Button>
				</div>
			)}
		</div>
	);
}
