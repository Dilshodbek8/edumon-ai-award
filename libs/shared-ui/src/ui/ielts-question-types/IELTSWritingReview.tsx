import type {
	StudentAnswerWithQuestionDto,
	StudentHomeworkWithFullHomeworkDto,
	TestSectionEntity,
} from '@esm-front/shared';
import { Save, Star } from 'lucide-react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import DOMPurify from 'dompurify';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { Badge } from '../badge';
import { Button } from '../button';
import { Card } from '../card';
import { Input } from '../input';
import { Label } from '../label';
import { Textarea } from '../textarea';
import {
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
} from '../resizable-panels';

// Type for section scores stored in the database
interface SectionScoreData {
	score: number;
	feedback?: string;
}

// IELTS Writing criteria types
type WritingCriterionKey =
	| 'task_achievement'
	| 'coherence_cohesion'
	| 'lexical_resource'
	| 'grammatical_range';

interface CriterionScore {
	score: number | '';
	feedback: string;
}

interface WritingCriteriaScores {
	task_achievement: CriterionScore;
	coherence_cohesion: CriterionScore;
	lexical_resource: CriterionScore;
	grammatical_range: CriterionScore;
}

// Labels for the criteria - Task 1 uses "Task Achievement", Task 2 uses "Task Response"
const WRITING_CRITERIA_LABELS_TASK1: Record<WritingCriterionKey, string> = {
	task_achievement: 'Task Achievement',
	coherence_cohesion: 'Coherence & Cohesion',
	lexical_resource: 'Lexical Resource',
	grammatical_range: 'Grammatical Range & Accuracy',
};

const WRITING_CRITERIA_LABELS_TASK2: Record<WritingCriterionKey, string> = {
	task_achievement: 'Task Response',
	coherence_cohesion: 'Coherence & Cohesion',
	lexical_resource: 'Lexical Resource',
	grammatical_range: 'Grammatical Range & Accuracy',
};

const DEFAULT_CRITERIA_SCORES: WritingCriteriaScores = {
	task_achievement: { score: '', feedback: '' },
	coherence_cohesion: { score: '', feedback: '' },
	lexical_resource: { score: '', feedback: '' },
	grammatical_range: { score: '', feedback: '' },
};

export interface IELTSWritingReviewProps {
	sections: TestSectionEntity[];
	studentAnswersMap: Map<string, StudentAnswerWithQuestionDto>;
	studentHomework?: StudentHomeworkWithFullHomeworkDto;
	/** Teacher mode enables scoring and feedback input */
	isTeacherMode?: boolean;
	/** Callback for score submission (teacher mode only) */
	onScoreSubmit?: (
		score: number,
		feedback: string,
		sectionScores?: Record<string, SectionScoreData>,
		skillScores?: Record<
			string,
			number | Record<string, { score: number; feedback?: string }>
		>,
	) => Promise<void>;
	/** Whether submission is in progress */
	isSubmitting?: boolean;
}

export function IELTSWritingReview({
	sections,
	studentAnswersMap,
	studentHomework,
	isTeacherMode = false,
	onScoreSubmit,
	isSubmitting = false,
}: IELTSWritingReviewProps) {
	const { t } = useTranslation();

	const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
	const currentSection = sections[currentSectionIndex];
	const isTask1 = currentSection?.part_number === 1;

	// Get criteria labels based on task type
	const getCriteriaLabels = (partNumber: number) => {
		return partNumber === 1
			? WRITING_CRITERIA_LABELS_TASK1
			: WRITING_CRITERIA_LABELS_TASK2;
	};

	// Get existing criteria and overall score from skill_scores
	const existingWritingCriteria = useMemo(() => {
		const skillScores = studentHomework?.skill_scores as
			| Record<
					string,
					| number
					| Record<string, Record<string, { score: number; feedback?: string }>>
			  >
			| undefined;
		return skillScores?.WRITING_CRITERIA as
			| Record<string, Record<string, { score: number; feedback?: string }>>
			| undefined;
	}, [studentHomework?.skill_scores]);

	// Get teacher's overall Writing band score
	const teacherOverallScore = useMemo(() => {
		const skillScores = studentHomework?.skill_scores as
			| Record<string, number | Record<string, unknown>>
			| undefined;
		return skillScores?.WRITING as number | undefined;
	}, [studentHomework?.skill_scores]);

	// Check if there's any teacher feedback to show
	const hasTeacherFeedback = useMemo(() => {
		if (teacherOverallScore !== undefined) return true;
		if (!existingWritingCriteria) return false;
		return Object.values(existingWritingCriteria).some(
			(sectionCriteria) =>
				sectionCriteria &&
				Object.values(sectionCriteria).some(
					(c) => c && (c.score !== undefined || c.feedback),
				),
		);
	}, [teacherOverallScore, existingWritingCriteria]);

	// Initialize criteria scores per task (section)
	const computeInitialTaskCriteria = useCallback((): Record<
		string,
		WritingCriteriaScores
	> => {
		const initial: Record<string, WritingCriteriaScores> = {};

		sections.forEach((section) => {
			const sectionId = section.id;
			const existingCriteria = existingWritingCriteria?.[sectionId];

			if (existingCriteria) {
				initial[sectionId] = {
					task_achievement: {
						score: existingCriteria.task_achievement?.score ?? '',
						feedback: existingCriteria.task_achievement?.feedback ?? '',
					},
					coherence_cohesion: {
						score: existingCriteria.coherence_cohesion?.score ?? '',
						feedback: existingCriteria.coherence_cohesion?.feedback ?? '',
					},
					lexical_resource: {
						score: existingCriteria.lexical_resource?.score ?? '',
						feedback: existingCriteria.lexical_resource?.feedback ?? '',
					},
					grammatical_range: {
						score: existingCriteria.grammatical_range?.score ?? '',
						feedback: existingCriteria.grammatical_range?.feedback ?? '',
					},
				};
			} else {
				initial[sectionId] = { ...DEFAULT_CRITERIA_SCORES };
			}
		});

		return initial;
	}, [sections, existingWritingCriteria]);

	// Per-task criteria scores state
	const [taskCriteriaScores, setTaskCriteriaScores] = useState<
		Record<string, WritingCriteriaScores>
	>(computeInitialTaskCriteria);

	// Re-initialize state when studentHomework data changes
	useEffect(() => {
		setTaskCriteriaScores(computeInitialTaskCriteria());
	}, [computeInitialTaskCriteria]);

	// Calculate task band score (average of 4 criteria, rounded to nearest 0.5)
	const calculateTaskBandScore = (
		criteria: WritingCriteriaScores,
	): number | '' => {
		const scores = [
			criteria.task_achievement.score,
			criteria.coherence_cohesion.score,
			criteria.lexical_resource.score,
			criteria.grammatical_range.score,
		].filter((s): s is number => s !== '');

		if (scores.length === 0) return '';

		const average = scores.reduce((a, b) => a + b, 0) / scores.length;
		return Math.round(average * 2) / 2;
	};

	// Get current task's criteria scores
	const currentTaskCriteria = currentSection
		? taskCriteriaScores[currentSection.id] || { ...DEFAULT_CRITERIA_SCORES }
		: { ...DEFAULT_CRITERIA_SCORES };

	// Current task band score
	const currentTaskBandScore = calculateTaskBandScore(currentTaskCriteria);

	// Calculate overall writing band score (average of all tasks)
	const overallBandScore = useMemo(() => {
		const taskScores = sections
			.map((section) => {
				const criteria = taskCriteriaScores[section.id];
				if (!criteria) return null;
				return calculateTaskBandScore(criteria);
			})
			.filter((s): s is number => s !== '' && s !== null);

		if (taskScores.length === 0) return null;
		const average = taskScores.reduce((a, b) => a + b, 0) / taskScores.length;
		return Math.round(average * 2) / 2;
	}, [sections, taskCriteriaScores]);

	// Check if all tasks have all criteria scored
	const allTasksFullyScored = useMemo(() => {
		return sections.every((section) => {
			const criteria = taskCriteriaScores[section.id];
			if (!criteria) return false;
			return (
				criteria.task_achievement.score !== '' &&
				criteria.coherence_cohesion.score !== '' &&
				criteria.lexical_resource.score !== '' &&
				criteria.grammatical_range.score !== ''
			);
		});
	}, [sections, taskCriteriaScores]);

	// Count words in text
	const countWords = (text: string): number => {
		if (!text) return 0;
		const strippedText = text.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
		const words = strippedText.trim().split(/\s+/).filter(Boolean);
		return words.length;
	};

	// Get current question and answer
	const currentQuestion = currentSection?.question_groups?.[0]?.questions?.[0];
	const currentQuestionGroup = currentSection?.question_groups?.[0];
	const currentAnswer = currentQuestion
		? studentAnswersMap.get(currentQuestion.id)
		: null;
	const answerText = currentAnswer?.text_answer || '';
	const wordCount = countWords(answerText);
	const config = currentQuestion?.question_config as
		| {
				minWords?: number;
				sampleAnswer?: string;
		  }
		| undefined;
	const minWords = config?.minWords || (isTask1 ? 150 : 250);
	const sampleAnswer = config?.sampleAnswer || '';

	// Handle criterion score change
	const handleCriterionScoreChange = (
		sectionId: string,
		criterion: WritingCriterionKey,
		value: string,
	) => {
		const numValue = value === '' ? '' : Math.min(9, Math.max(0, Number(value)));
		setTaskCriteriaScores((prev) => ({
			...prev,
			[sectionId]: {
				...prev[sectionId],
				[criterion]: {
					...prev[sectionId]?.[criterion],
					score: numValue,
				},
			},
		}));
	};

	// Handle criterion feedback change
	const handleCriterionFeedbackChange = (
		sectionId: string,
		criterion: WritingCriterionKey,
		value: string,
	) => {
		setTaskCriteriaScores((prev) => ({
			...prev,
			[sectionId]: {
				...prev[sectionId],
				[criterion]: {
					...prev[sectionId]?.[criterion],
					feedback: value,
				},
			},
		}));
	};

	// Build combined feedback string
	const buildCombinedFeedback = () => {
		return sections
			.map((section) => {
				const criteria = taskCriteriaScores[section.id];
				if (!criteria) return '';
				const labels = getCriteriaLabels(section.part_number || 1);
				const taskScore = calculateTaskBandScore(criteria);
				const feedbackParts = (Object.keys(labels) as WritingCriterionKey[])
					.filter((key) => criteria[key].feedback)
					.map((key) => `**${labels[key]}:** ${criteria[key].feedback}`);
				if (feedbackParts.length === 0) return '';
				return `## Task ${section.part_number} (Band: ${taskScore || 'N/A'})\n${feedbackParts.join('\n\n')}`;
			})
			.filter(Boolean)
			.join('\n\n---\n\n');
	};

	const handleSubmit = async () => {
		if (overallBandScore === null || !onScoreSubmit) return;

		const combinedFeedback = buildCombinedFeedback();

		// Build section_scores for backward compatibility
		const sectionScores: Record<string, SectionScoreData> = {};
		sections.forEach((section) => {
			const criteria = taskCriteriaScores[section.id];
			if (criteria) {
				const taskScore = calculateTaskBandScore(criteria);
				if (taskScore !== '') {
					sectionScores[section.id] = {
						score: taskScore,
						feedback: (
							Object.keys(
								getCriteriaLabels(section.part_number || 1),
							) as WritingCriterionKey[]
						)
							.filter((key) => criteria[key].feedback)
							.map(
								(key) =>
									`${getCriteriaLabels(section.part_number || 1)[key]}: ${criteria[key].feedback}`,
							)
							.join('\n'),
					};
				}
			}
		});

		// Build skill_scores with criteria details per task
		const writingCriteria: Record<
			string,
			Record<string, { score: number; feedback?: string }>
		> = {};
		sections.forEach((section) => {
			const criteria = taskCriteriaScores[section.id];
			if (criteria) {
				writingCriteria[section.id] = {
					task_achievement: {
						score: criteria.task_achievement.score as number,
						feedback: criteria.task_achievement.feedback || undefined,
					},
					coherence_cohesion: {
						score: criteria.coherence_cohesion.score as number,
						feedback: criteria.coherence_cohesion.feedback || undefined,
					},
					lexical_resource: {
						score: criteria.lexical_resource.score as number,
						feedback: criteria.lexical_resource.feedback || undefined,
					},
					grammatical_range: {
						score: criteria.grammatical_range.score as number,
						feedback: criteria.grammatical_range.feedback || undefined,
					},
				};
			}
		});

		const skillScores: Record<
			string,
			number | Record<string, Record<string, { score: number; feedback?: string }>>
		> = {
			WRITING: overallBandScore,
			WRITING_CRITERIA: writingCriteria,
		};

		await onScoreSubmit(
			overallBandScore,
			combinedFeedback,
			sectionScores,
			skillScores as Record<
				string,
				number | Record<string, { score: number; feedback?: string }>
			>,
		);
	};

	if (!sections || sections.length === 0) {
		return (
			<Card className="p-8">
				<div className="text-center text-muted-foreground">
					{t('No writing sections available')}
				</div>
			</Card>
		);
	}

	const criteriaLabels = getCriteriaLabels(currentSection?.part_number || 1);

	return (
		<div className="flex flex-col h-full">
			{/* Section Header */}
			{currentSection && (
				<div className="pb-4 flex-shrink-0">
					<div className="bg-[#f1f2ec] border border-gray-300 rounded px-6 py-3">
						<div className="flex items-center justify-between">
							<div>
								<h2 className="font-bold text-base text-black">
									Task {currentSection.part_number}
								</h2>
								<p className="font-medium text-gray-600">
									{currentSection.title && `${currentSection.title}. `}
									{isTask1 ? 'Write at least 150 words.' : 'Write at least 250 words.'}
								</p>
							</div>
							<div className="flex items-center gap-4">
								{currentTaskBandScore !== '' && (
									<Badge className="bg-blue-600 text-white">
										Task {currentSection.part_number}: {currentTaskBandScore}
									</Badge>
								)}
								{isTeacherMode && overallBandScore !== null && (
									<Badge className="bg-purple-600 text-white">
										{t('Overall')}: {overallBandScore}
									</Badge>
								)}
							</div>
						</div>
					</div>
				</div>
			)}

			{/* Main content with split panels */}
			<ResizablePanelGroup
				direction="horizontal"
				className="flex-1 w-full overflow-hidden min-h-0 border rounded-lg"
			>
				{/* Left Panel - Task Prompt/Question */}
				<ResizablePanel defaultSize={35} minSize={25}>
					<div className="h-full overflow-y-auto bg-background p-6">
						{/* Task 1: Instruction before content (graph/image) */}
						{isTask1 && currentQuestionGroup?.instruction && (
							<div
								className="prose prose-sm max-w-none mb-4"
								dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(currentQuestionGroup.instruction) }}
							/>
						)}

						{/* Task Content (includes image/graph for Task 1) */}
						{currentSection?.content && (
							<div className="minimal-tiptap-editor">
								<div
									className="tiptap ProseMirror [&_p.text-node:empty]:min-h-[1.5em]"
									dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(currentSection.content) }}
								/>
							</div>
						)}

						{/* Task 2: Instruction after content */}
						{!isTask1 && currentQuestionGroup?.instruction && (
							<div
								className="prose prose-sm max-w-none mt-4"
								dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(currentQuestionGroup.instruction) }}
							/>
						)}
					</div>
				</ResizablePanel>

				<ResizableHandle withHandle />

				{/* Middle Panel - Student Answer */}
				<ResizablePanel defaultSize={35} minSize={25}>
					<div className="h-full overflow-y-auto p-6 pb-20 space-y-6">
						{/* Student's Answer */}
						<div className="space-y-3">
							<div className="flex items-center justify-between">
								<h3 className="font-semibold text-lg">{t("Student's Answer")}</h3>
								<span
									className={cn(
										'text-sm font-medium px-2 py-1 rounded',
										wordCount >= minWords
											? 'bg-green-100 text-green-700'
											: 'bg-amber-100 text-amber-700',
									)}
								>
									{wordCount} / {minWords} {t('words')}
								</span>
							</div>
							<div className="border rounded-lg p-4 bg-white min-h-[300px] overflow-y-auto minimal-tiptap-editor">
								{answerText ? (
									<div
										className="tiptap ProseMirror prose prose-sm max-w-none [&_p.text-node:empty]:min-h-[1.5em]"
										dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(answerText) }}
									/>
								) : (
									<p className="text-muted-foreground italic">
										{t('No answer submitted')}
									</p>
								)}
							</div>
						</div>

						{/* Student Mode: Sample Answer Section */}
						{!isTeacherMode && sampleAnswer && (
							<div className="space-y-3">
								<h3 className="font-semibold text-lg text-green-700">
									{t('Sample Answer')}
								</h3>
								<div className="border border-green-200 rounded-lg p-4 bg-green-50 minimal-tiptap-editor">
									<div
										className="tiptap ProseMirror prose prose-sm max-w-none [&_p.text-node:empty]:min-h-[1.5em]"
										dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(sampleAnswer) }}
									/>
								</div>
							</div>
						)}
					</div>
				</ResizablePanel>

				{/* Right Panel - Teacher Scoring (only in teacher mode) */}
				{isTeacherMode && (
					<>
						<ResizableHandle withHandle />
						<ResizablePanel defaultSize={30} minSize={25}>
							<div className="h-full bg-gray-50 overflow-hidden flex flex-col">
								{/* Header - sticky at top */}
								<div className="px-4 py-3 border-b bg-white flex items-center justify-between min-h-[56px] flex-shrink-0">
									<h3 className="font-semibold text-gray-900">
										{t('Scoring by Criteria')}
									</h3>
									{currentTaskBandScore !== '' && (
										<Badge className="bg-blue-600 text-white">
											{currentTaskBandScore}
										</Badge>
									)}
								</div>

								{/* Scrollable content area */}
								<div className="flex-1 overflow-y-auto min-h-0">
									<div className="p-4 space-y-4">
										{/* Criteria scoring */}
										{currentSection &&
											(Object.keys(criteriaLabels) as WritingCriterionKey[]).map(
												(criterion) => (
													<div
														key={criterion}
														className="space-y-2 pb-4 w-full border-b border-gray-200 last:border-0"
													>
														<div className="flex justify-between w-full items-center">
															<Label className="text-sm font-medium text-gray-900">
																{t(criteriaLabels[criterion])}
															</Label>
															<div className="w-20 flex-shrink-0">
																<Input
																	type="number"
																	min={0}
																	max={9}
																	step={0.5}
																	value={currentTaskCriteria[criterion].score}
																	onChange={(e) =>
																		handleCriterionScoreChange(
																			currentSection.id,
																			criterion,
																			e.target.value,
																		)
																	}
																	placeholder="0-9"
																	className="h-8 text-center"
																/>
															</div>
														</div>
														<Textarea
															value={currentTaskCriteria[criterion].feedback}
															onChange={(e) =>
																handleCriterionFeedbackChange(
																	currentSection.id,
																	criterion,
																	e.target.value,
																)
															}
															placeholder={t(`Feedback for ${criteriaLabels[criterion]}...`)}
															rows={2}
															className="resize-none text-sm"
														/>
													</div>
												),
											)}
									</div>
								</div>

								{/* Submit Button - sticky at bottom */}
								<div className="border-t p-2 bg-white flex-shrink-0">
									<Button
										onClick={handleSubmit}
										disabled={isSubmitting || !allTasksFullyScored}
										className={cn(
											'w-full gap-2',
											allTasksFullyScored && !isSubmitting
												? 'bg-green-600 hover:bg-green-700'
												: '',
										)}
									>
										<Save className="h-4 w-4" />
										{t('Submit All')}
										{overallBandScore !== null && ` (${overallBandScore})`}
									</Button>
									{!allTasksFullyScored && sections.length > 1 && (
										<p className="text-xs text-center text-muted-foreground mt-2">
											{t('Score all criteria for all tasks to submit')}
										</p>
									)}
								</div>
							</div>
						</ResizablePanel>
					</>
				)}

				{/* Right Panel - Teacher Feedback (student mode, read-only) */}
				{!isTeacherMode && hasTeacherFeedback && (
					<>
						<ResizableHandle withHandle />
						<ResizablePanel defaultSize={30} minSize={25}>
							<div className="h-full bg-purple-50 overflow-hidden flex flex-col">
								{/* Header */}
								<div className="px-4 py-3 border-b bg-white flex items-center justify-between min-h-[56px] flex-shrink-0">
									<h3 className="font-semibold text-purple-900 flex items-center gap-2">
										<Star className="h-5 w-5" />
										{t("Teacher's Feedback")}
									</h3>
									{teacherOverallScore !== undefined && (
										<Badge className="bg-blue-600 text-white">
											{t('Overall')}: {teacherOverallScore}
										</Badge>
									)}
								</div>

								{/* Scrollable content area */}
								<div className="flex-1 overflow-y-auto min-h-0">
									<div className="p-4 space-y-4">
										{/* Task band score */}
										{currentTaskBandScore !== '' && (
											<div className="flex items-center justify-between p-3 bg-blue-100 rounded-lg">
												<span className="font-medium text-blue-900">
													Task {currentSection?.part_number} {t('Band Score')}
												</span>
												<Badge className="bg-blue-600 text-white text-base px-3 py-1">
													{currentTaskBandScore}
												</Badge>
											</div>
										)}

										{/* Criteria feedback */}
										{currentSection &&
											(Object.keys(criteriaLabels) as WritingCriterionKey[]).map(
												(criterion) => {
													const data = currentTaskCriteria[criterion];
													if (data.score === '' && !data.feedback) return null;
													return (
														<div
															key={criterion}
															className="border border-purple-200 rounded-lg p-4 bg-white"
														>
															<div className="flex items-center justify-between mb-2">
																<span className="font-medium text-purple-900">
																	{t(criteriaLabels[criterion])}
																</span>
																{data.score !== '' && (
																	<Badge
																		variant="outline"
																		className="text-purple-700 border-purple-300"
																	>
																		{String(data.score)}
																	</Badge>
																)}
															</div>
															{data.feedback && (
																<p className="text-purple-800 text-sm whitespace-pre-wrap">
																	{data.feedback}
																</p>
															)}
														</div>
													);
												},
											)}

										{/* Show message if no criteria feedback for current task */}
										{currentSection &&
											!Object.values(currentTaskCriteria).some(
												(c) => c.score !== '' || c.feedback,
											) && (
												<div className="text-center text-muted-foreground py-4">
													{t('No feedback for this task yet')}
												</div>
											)}
									</div>
								</div>
							</div>
						</ResizablePanel>
					</>
				)}
			</ResizablePanelGroup>

			{/* Task Navigation Footer - At bottom of component */}
			<div className="border-t bg-white border-gray-200 flex-shrink-0 m">
				<div className="flex">
					{sections.map((section, idx) => {
						const sectionQuestion = section.question_groups?.[0]?.questions?.[0];
						const sectionAnswer = sectionQuestion
							? studentAnswersMap.get(sectionQuestion.id)
							: null;
						const sectionAnswerText = sectionAnswer?.text_answer || '';
						const sectionWordCount = countWords(sectionAnswerText);
						const sectionConfig = sectionQuestion?.question_config as
							| { minWords?: number }
							| undefined;
						const sectionMinWords =
							sectionConfig?.minWords || (section.part_number === 1 ? 150 : 250);
						const isAnswered = sectionWordCount >= sectionMinWords;
						const isActive = currentSectionIndex === idx;

						// Get task band score
						const taskCriteria = taskCriteriaScores[section.id];
						const taskScore = taskCriteria
							? calculateTaskBandScore(taskCriteria)
							: '';
						const hasAllScores =
							taskCriteria &&
							taskCriteria.task_achievement.score !== '' &&
							taskCriteria.coherence_cohesion.score !== '' &&
							taskCriteria.lexical_resource.score !== '' &&
							taskCriteria.grammatical_range.score !== '';

						return (
							<button
								key={section.id}
								type="button"
								onClick={() => setCurrentSectionIndex(idx)}
								className={cn(
									'flex items-center justify-center flex-1 gap-3 px-4 py-4 cursor-pointer min-w-0 overflow-hidden transition-colors',
									isActive
										? 'bg-[rgba(0,0,0,0.05)]'
										: 'bg-[rgba(0,0,0,0)] hover:bg-[rgba(0,0,0,0.05)]',
								)}
							>
								<b className="text-nowrap shrink-0">Task {section.part_number}</b>
								<span
									className={cn(
										'text-sm',
										isAnswered ? 'text-green-600' : 'text-gray-500',
									)}
								>
									{sectionWordCount} / {sectionMinWords} {t('words')}
								</span>
								{isTeacherMode && taskScore !== '' && (
									<Badge
										className={cn(
											'text-sm',
											hasAllScores
												? 'bg-green-100 text-green-700'
												: 'bg-amber-100 text-amber-700',
										)}
									>
										{taskScore}
									</Badge>
								)}
							</button>
						);
					})}
				</div>
			</div>
		</div>
	);
}
