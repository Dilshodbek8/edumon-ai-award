import { Button } from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import { Plus } from 'lucide-react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { useCallback } from 'react';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';
import { IELTSWritingQuestionType } from '@esm-front/shared/schema';
import { WritingSectionCard } from './writing-section-card';
import { TestFormSkeleton } from '../test-type-selector/test-form-skeleton';

interface IELTSWritingFormProps {
	isPending?: boolean;
	isLoadingTest?: boolean;
}

export default function IELTSWritingForm({
	isPending = false,
	isLoadingTest = false,
}: IELTSWritingFormProps) {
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
		const isTask1 = sections.length === 0;
		const partNumber = sections.length + 1;

		// Calculate the next question number
		let nextQuestionNumber = 1;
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

		// Default question type and settings based on task
		const defaultQuestionType = isTask1
			? IELTSWritingQuestionType.WRITING_ACADEMIC_TASK1_LINE_GRAPH
			: IELTSWritingQuestionType.WRITING_ACADEMIC_TASK2_OPINION;

		const defaultTimeLimit = isTask1 ? 20 : 40;
		const defaultMinWords = isTask1 ? 150 : 250;
		const defaultMaxWords = isTask1 ? 200 : 300;

		const defaultInstruction = isTask1
			? 'Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.'
			: 'Write about the following topic. Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.';

		append({
			title: isTask1 ? 'Writing Task 1' : 'Writing Task 2',
			part_number: partNumber,
			skill_type: 'WRITING',
			content: '',
			time_limit_minutes: defaultTimeLimit,
			difficulty: 'MEDIUM' as const,
			question_groups: [
				{
					question_type: defaultQuestionType as any,
					question_number_start: nextQuestionNumber,
					question_number_end: nextQuestionNumber,
					instruction: defaultInstruction,
					points: 0, // Writing is scored holistically
					order_number: 1,
					shared_options: [],
					questions: [
						{
							question_number: nextQuestionNumber,
							question_text: '',
							question_type: defaultQuestionType as any,
							points: 0,
							question_config: {
								minWords: defaultMinWords,
								maxWords: defaultMaxWords,
								timeLimit: defaultTimeLimit,
								taskType: isTask1 ? 'ACADEMIC_TASK1' : 'ACADEMIC_TASK2',
							},
						},
					],
				},
			],
		});
	}, [append, sections, form]);

	return (
		<div className="container mx-auto w-full max-w-4xl py-6 pb-28">
			<div className="space-y-4">
				{/* Sections Error */}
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
						<h3 className="font-semibold text-lg">Writing Tasks</h3>
						<Button
							type="button"
							onClick={addSection}
							variant="outline"
							size="sm"
							disabled={sections.length >= 2 || isLoadingTest}
						>
							<Plus className="mr-2 h-4 w-4" />
							Add Task
						</Button>
					</div>

					{isLoadingTest ? (
						<TestFormSkeleton variant="ielts" />
					) : (
						<>
							{sections.length === 0 && (
								<div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center">
									<p className="mb-4 text-gray-600">
										No tasks yet. Click the button above to add the first task.
									</p>
									<Button type="button" onClick={addSection} variant="default">
										<Plus className="mr-2 h-4 w-4" />
										Add Task 1
									</Button>
								</div>
							)}

							{sections.map((section, index) => {
								const handleRemoveSection = () => remove(index);
								return (
									<WritingSectionCard
										key={section.id}
										sectionIndex={index}
										remove={handleRemoveSection}
									/>
								);
							})}

							{/* Bottom Add Section Button */}
							{sections.length > 0 && sections.length < 2 && (
								<div className="flex justify-center pt-2">
									<Button type="button" onClick={addSection} variant="outline" size="sm">
										<Plus className="mr-2 h-4 w-4" />
										{sections.length === 1 ? 'Add Task 2' : 'Add Task'}
									</Button>
								</div>
							)}
						</>
					)}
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
							Cancel
						</Button>
						<Button
							type="submit"
							className="rounded-lg"
							disabled={isPending || isLoadingTest}
						>
							{isPending ? 'Saving...' : 'Save'}
						</Button>
					</div>
				)}
			</div>
		</div>
	);
}
