import {
	Button,
	cn,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	MinimalTiptapEditor,
} from '@esm-front/shared-ui';
import { useTestContext } from '@esm-front/shared/hooks';
import {
	AlertTriangle,
	BookOpen,
	ChevronDown,
	ChevronUp,
	Lightbulb,
	Plus,
} from 'lucide-react';
import { useCallback, useState } from 'react';
import { useFieldArray, useFormContext } from 'react-hook-form';
import type { IELTSTestFormSchemaType } from '@esm-front/shared/schema';
import { IELTSSpeakingQuestionType } from '@esm-front/shared/schema';
import { SpeakingSectionCard } from './speaking-section-card';
import { TestFormSkeleton } from '../test-type-selector/test-form-skeleton';

interface IELTSSpeakingFormProps {
	isPending?: boolean;
	isLoadingTest?: boolean;
}

// IELTS Speaking test structure:
// Part 1: Interview (4-5 minutes) - personal questions about familiar topics
// Part 2: Long Turn / Cue Card (3-4 minutes) - 1 min prep + 1-2 min speaking
// Part 3: Discussion (4-5 minutes) - deeper discussion related to Part 2 topic

// Collapsible section component for tips, vocabulary, and mistakes
interface CollapsibleTipsSectionProps {
	title: string;
	icon: React.ReactNode;
	defaultOpen?: boolean;
	children: React.ReactNode;
}

function CollapsibleTipsSection({
	title,
	icon,
	defaultOpen = false,
	children,
}: CollapsibleTipsSectionProps) {
	const [isOpen, setIsOpen] = useState(defaultOpen);

	return (
		<div className="rounded-lg border border-gray-200 bg-gray-50">
			<button
				type="button"
				onClick={() => setIsOpen(!isOpen)}
				className="flex w-full items-center justify-between p-3 text-left hover:bg-gray-100 transition-colors rounded-lg"
			>
				<div className="flex items-center gap-2 text-gray-700">
					{icon}
					<span className="font-medium text-sm">{title}</span>
				</div>
				{isOpen ? (
					<ChevronUp className="h-4 w-4 text-gray-500" />
				) : (
					<ChevronDown className="h-4 w-4 text-gray-500" />
				)}
			</button>
			<div
				className={cn(
					'overflow-hidden transition-all duration-200',
					isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0',
				)}
			>
				<div className="p-3 pt-0">{children}</div>
			</div>
		</div>
	);
}

const SPEAKING_PARTS = [
	{
		partNumber: 1,
		title: 'Part 1: Interview',
		questionType: IELTSSpeakingQuestionType.SPEAKING_PART1_INTERVIEW,
		timeLimit: 5,
		instruction:
			'In Part 1, the examiner will ask you general questions about yourself and a range of familiar topics, such as home, family, work, studies and interests. This part lasts between 4 and 5 minutes.',
		questionCount: 4,
	},
	{
		partNumber: 2,
		title: 'Part 2: Long Turn (Cue Card)',
		questionType: IELTSSpeakingQuestionType.SPEAKING_PART2_LONG_TURN,
		timeLimit: 4,
		instruction:
			'In Part 2, you will be given a task card with a topic. You will have 1 minute to prepare and make notes before speaking for 1-2 minutes on the topic. The examiner will then ask one or two follow-up questions.',
		questionCount: 1,
	},
	{
		partNumber: 3,
		title: 'Part 3: Discussion',
		questionType: IELTSSpeakingQuestionType.SPEAKING_PART3_DISCUSSION,
		timeLimit: 5,
		instruction:
			'In Part 3, the examiner will ask further questions connected to the topic in Part 2. These questions will give you the opportunity to discuss more abstract ideas and issues. This part lasts between 4 and 5 minutes.',
		questionCount: 4,
	},
];

export default function IELTSSpeakingForm({
	isPending = false,
	isLoadingTest = false,
}: IELTSSpeakingFormProps) {
	const { userData, readOnly } = useTestContext();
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
		// Determine which part to add next
		const existingPartNumbers = sections.map((_, idx) =>
			form.getValues(`sections.${idx}.part_number`),
		);

		// Find the next part that hasn't been added yet
		const nextPart = SPEAKING_PARTS.find(
			(part) => !existingPartNumbers.includes(part.partNumber),
		);

		if (!nextPart) return; // All parts already added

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

		// Generate default questions for this part
		const questions = Array.from(
			{ length: nextPart.questionCount },
			(_, idx) => ({
				question_number: nextQuestionNumber + idx,
				question_text: '',
				question_type: nextPart.questionType as any,
				points: 0, // Speaking is holistically graded
				question_config: {
					// Speaking-specific config
					prepTime: nextPart.partNumber === 2 ? 1 : undefined, // 1 minute prep for Part 2
					speakingTime: nextPart.partNumber === 2 ? 2 : undefined, // 2 minutes speaking for Part 2
				},
			}),
		);

		append({
			title: nextPart.title,
			part_number: nextPart.partNumber,
			skill_type: 'SPEAKING',
			content: '', // Topic/context description
			time_limit_minutes: nextPart.timeLimit,
			difficulty: 'MEDIUM' as const,
			question_groups: [
				{
					question_type: nextPart.questionType as any,
					question_number_start: nextQuestionNumber,
					question_number_end: nextQuestionNumber + nextPart.questionCount - 1,
					instruction: nextPart.instruction,
					points: 0, // Speaking is scored holistically
					order_number: 1,
					shared_options: [],
					questions,
				},
			],
		});
	}, [append, sections, form]);

	// Get the label for the next part to add
	const getNextPartLabel = () => {
		const existingPartNumbers = sections.map((_, idx) =>
			form.getValues(`sections.${idx}.part_number`),
		);
		const nextPart = SPEAKING_PARTS.find(
			(part) => !existingPartNumbers.includes(part.partNumber),
		);
		return nextPart?.title || 'Add Part';
	};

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
						<h3 className="font-semibold text-lg">Speaking Parts</h3>
						<Button
							type="button"
							onClick={addSection}
							variant="outline"
							size="sm"
							disabled={sections.length >= 3 || isLoadingTest}
						>
							<Plus className="mr-2 h-4 w-4" />
							{getNextPartLabel()}
						</Button>
					</div>

					{isLoadingTest ? (
						<TestFormSkeleton variant="ielts" />
					) : (
						<>
							{sections.length === 0 && (
								<div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center">
									<p className="mb-4 text-gray-600">
										No speaking parts yet. Click the button above to add Part 1:
										Interview.
									</p>
									<Button type="button" onClick={addSection} variant="default">
										<Plus className="mr-2 h-4 w-4" />
										Add Part 1: Interview
									</Button>
								</div>
							)}

							{sections.map((section, index) => {
								const handleRemoveSection = () => remove(index);
								return (
									<SpeakingSectionCard
										key={section.id}
										sectionIndex={index}
										remove={handleRemoveSection}
									/>
								);
							})}

							{/* Bottom Add Section Button */}
							{sections.length > 0 && sections.length < 3 && (
								<div className="flex justify-center pt-2">
									<Button type="button" onClick={addSection} variant="outline" size="sm">
										<Plus className="mr-2 h-4 w-4" />
										{getNextPartLabel()}
									</Button>
								</div>
							)}
						</>
					)}
				</div>

				{/* Tips & Resources Section (Test Level) */}
				{!isLoadingTest && sections.length > 0 && (
					<div className="space-y-4 rounded-lg border-2 border-blue-200 bg-blue-50 p-4">
						<h3 className="font-semibold text-lg text-blue-900">Tips & Resources</h3>
						<p className="text-sm text-blue-700">
							Add useful vocabulary, tips, and common mistakes that apply to the entire
							speaking test. These will be shown to students in the review page.
						</p>

						<div className="space-y-3">
							{/* Useful Vocabulary */}
							<CollapsibleTipsSection
								title="Useful Vocabulary"
								icon={<BookOpen className="h-4 w-4" />}
								defaultOpen={false}
							>
								<FormField
									control={control}
									name="config.speakingTips.usefulVocabulary"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<MinimalTiptapEditor
													{...field}
													organizationId={userData?.active_org_id}
													className="min-h-32 w-full rounded-xl bg-white"
													editorContentClassName="overflow-auto h-full flex grow"
													placeholder="Enter useful vocabulary, phrases, and expressions for this test..."
													editorClassName="focus:outline-none px-5 py-4 h-full grow"
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</CollapsibleTipsSection>

							{/* Tips */}
							<CollapsibleTipsSection
								title="Tips"
								icon={<Lightbulb className="h-4 w-4" />}
								defaultOpen={false}
							>
								<FormField
									control={control}
									name="config.speakingTips.tips"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<MinimalTiptapEditor
													{...field}
													organizationId={userData?.active_org_id}
													className="min-h-32 w-full rounded-xl bg-white"
													editorContentClassName="overflow-auto h-full flex grow"
													placeholder="Enter tips and strategies for this speaking test..."
													editorClassName="focus:outline-none px-5 py-4 h-full grow"
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</CollapsibleTipsSection>

							{/* Common Mistakes */}
							<CollapsibleTipsSection
								title="Common Mistakes"
								icon={<AlertTriangle className="h-4 w-4" />}
								defaultOpen={false}
							>
								<FormField
									control={control}
									name="config.speakingTips.commonMistakes"
									render={({ field }) => (
										<FormItem>
											<FormControl>
												<MinimalTiptapEditor
													{...field}
													organizationId={userData?.active_org_id}
													className="min-h-32 w-full rounded-xl bg-white"
													editorContentClassName="overflow-auto h-full flex grow"
													placeholder="Enter common mistakes to avoid in this speaking test..."
													editorClassName="focus:outline-none px-5 py-4 h-full grow"
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</CollapsibleTipsSection>
						</div>
					</div>
				)}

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
