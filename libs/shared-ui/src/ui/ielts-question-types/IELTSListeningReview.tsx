import {
	QuestionGroupEntityQuestionType,
	type QuestionGroupEntity,
	type StudentAnswerWithQuestionDto,
	type TestEntity,
	type TestSectionEntity,
} from '@esm-front/shared';
import { useEffect, useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import { useTranslation } from 'react-i18next';
import { AudioPlayer } from '../audio-player';
import { Card } from '../card';
import { cn } from '../../lib/utils';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '../dialog';
import {
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
} from '../resizable-panels';
import { DiagramLabellingQuestion } from './DiagramLabellingQuestion';
import { GroupCompletionQuestion } from './GroupCompletionQuestion';
import { ListeningMatchingQuestion } from './ListeningMatchingQuestion';
import { MultipleChoiceQuestion } from './MultipleChoiceQuestion';
import { SharedMultipleChoiceQuestion } from './SharedMultipleChoiceQuestion';
import { SummaryCompletionQuestion } from './SummaryCompletionQuestion';

export interface IELTSListeningReviewProps {
	sections: TestSectionEntity[];
	studentAnswersMap: Map<string, StudentAnswerWithQuestionDto>;
	test: Pick<TestEntity, 'audio_file_id'>;
}

export function IELTSListeningReview({
	sections,
	studentAnswersMap,
	test,
}: IELTSListeningReviewProps) {
	const { t } = useTranslation();

	const allQuestions = sections.flatMap(
		(section) =>
			section.question_groups?.flatMap((group) => group.questions || []) || [],
	);

	const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
	const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
	const [selectedExplanation, setSelectedExplanation] = useState<{
		questionNumber: number;
		explanation: string;
	} | null>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const currentSection = sections[currentSectionIndex];

	const questionRefs = useRef<Map<string, HTMLDivElement>>(new Map());
	const questionsContainerRef = useRef<HTMLDivElement>(null);

	// Navigate to a specific question by its number (1-based)
	const goToQuestionByNumber = (questionNumber: number) => {
		const targetQuestion = allQuestions[questionNumber - 1];
		if (!targetQuestion) return;

		setActiveQuestionId(targetQuestion.id);

		setTimeout(() => {
			const questionElement = questionRefs.current.get(targetQuestion.id);
			if (questionElement) {
				questionElement.scrollIntoView({
					behavior: 'smooth',
					block: 'start',
				});
			}
		}, 100);
	};

	// Process content with highlighted chunks from questions
	const processedContent = useMemo(() => {
		if (!currentSection?.content) return '';

		let content = currentSection.content;
		const questionsWithPassages: Array<{
			fromPassage: string;
			fromPassageText: string;
			questionNumber: number;
			explanation: string;
		}> = [];

		currentSection.question_groups?.forEach((group) => {
			group.questions?.forEach((question) => {
				if (question.from_passage && question.from_passage.trim()) {
					const tempDiv = document.createElement('div');
					tempDiv.innerHTML = DOMPurify.sanitize(question.from_passage.trim());
					const passageText = tempDiv.textContent || tempDiv.innerText || '';

					if (passageText.trim()) {
						questionsWithPassages.push({
							fromPassage: question.from_passage.trim(),
							fromPassageText: passageText.trim(),
							questionNumber: question.question_number || 0,
							explanation: question.explanation || '',
						});
					}
				}
			});
		});

		questionsWithPassages.sort(
			(a, b) => b.fromPassageText.length - a.fromPassageText.length,
		);

		questionsWithPassages.forEach(
			({ fromPassageText, questionNumber, explanation }) => {
				const escapedPassage = fromPassageText.replace(
					/[.*+?^${}()|[\]\\]/g,
					'\\$&',
				);

				const regex = new RegExp(`(${escapedPassage})`, 'i');

				const highlightHtml = `<span class="highlighted-passage bg-yellow-200 dark:bg-yellow-700 cursor-pointer hover:bg-yellow-300 dark:hover:bg-yellow-600 transition-colors px-1 rounded" data-question-number="${questionNumber}" data-explanation="${explanation.replace(/"/g, '&quot;')}" style="display: inline-flex; align-items: center; vertical-align: baseline;"><span class="inline-flex items-center justify-center text-xs font-bold text-white bg-blue-600 rounded-full mr-1" style="width: 18px; height: 18px; flex-shrink: 0;">${questionNumber}</span><span style="display: inline;">$1</span></span>`;

				const tempDiv = document.createElement('div');
				tempDiv.innerHTML = DOMPurify.sanitize(content);

				function processNode(node: Node) {
					if (node.nodeType === Node.TEXT_NODE) {
						const text = node.textContent || '';
						if (regex.test(text)) {
							const span = document.createElement('span');
							span.innerHTML = DOMPurify.sanitize(text.replace(regex, highlightHtml));
							node.parentNode?.replaceChild(span, node);
							return true;
						}
					} else if (node.nodeType === Node.ELEMENT_NODE) {
						const element = node as Element;
						if (
							element.classList.contains('highlighted-passage') ||
							element.tagName === 'SCRIPT' ||
							element.tagName === 'STYLE'
						) {
							return false;
						}

						const children = Array.from(node.childNodes);
						for (const child of children) {
							if (processNode(child)) {
								return true;
							}
						}
					}
					return false;
				}

				processNode(tempDiv);
				content = tempDiv.innerHTML;
			},
		);

		return content;
	}, [currentSection]);

	// Handle click on highlighted passages
	useEffect(() => {
		const handleHighlightClick = (e: MouseEvent) => {
			const target = e.target as HTMLElement;
			const highlightElement = target.closest(
				'.highlighted-passage',
			) as HTMLElement;

			if (highlightElement) {
				const questionNumber = highlightElement.getAttribute(
					'data-question-number',
				);
				const explanation = highlightElement.getAttribute('data-explanation');

				if (questionNumber && explanation) {
					setSelectedExplanation({
						questionNumber: parseInt(questionNumber, 10),
						explanation,
					});
				}
			}
		};

		const contentElement = contentRef.current;
		if (contentElement) {
			contentElement.addEventListener('click', handleHighlightClick);
			return () => {
				contentElement.removeEventListener('click', handleHighlightClick);
			};
		}
	}, [processedContent]);

	// Render questions based on type
	const renderQuestionGroup = (group: QuestionGroupEntity) => {
		if (!group || !group.questions) return null;

		const questionType = group.question_type;
		const sharedOptions = group.shared_options || [];

		// Handle linked questions for MULTIPLE_CHOICE_MULTI
		const hasLinkedQuestions = group.questions.some((q) => q.linked_question_id);

		if (
			questionType ===
				QuestionGroupEntityQuestionType.LISTENING_MULTIPLE_CHOICE_MULTI &&
			hasLinkedQuestions
		) {
			const parentQuestions = group.questions.filter((q) => !q.linked_question_id);

			return parentQuestions.map((parentQuestion) => {
				const linkedQuestions = group.questions!.filter(
					(q) => q.linked_question_id === parentQuestion.id,
				);

				const allQuestionsInSet = [parentQuestion, ...linkedQuestions];

				const studentAnswer = studentAnswersMap.get(parentQuestion.id);
				const rawAnswer = studentAnswer?.answer_data?.answer;
				const answer = rawAnswer
					? Array.isArray(rawAnswer)
						? rawAnswer
						: [rawAnswer as string]
					: null;
				const isActive = allQuestionsInSet.some((q) => q.id === activeQuestionId);

				return (
					<div
						key={parentQuestion.id}
						ref={(el) => {
							if (el) {
								allQuestionsInSet.forEach((q) => {
									questionRefs.current.set(q.id, el);
								});
							} else {
								allQuestionsInSet.forEach((q) => {
									questionRefs.current.delete(q.id);
								});
							}
						}}
						className={cn(
							'rounded-lg p-4 transition-all duration-200',
							isActive && 'bg-primary/10 border border-primary/30 shadow-md',
						)}
					>
						<SharedMultipleChoiceQuestion
							questionGroup={group}
							parentQuestion={parentQuestion}
							linkedQuestions={linkedQuestions}
							answer={answer as string[] | null}
							onAnswerChange={() => {}}
							disabled={true}
							showCorrectAnswer={true}
						/>
					</div>
				);
			});
		}

		// Group completion types
		const completionTypes = [
			QuestionGroupEntityQuestionType.LISTENING_SUMMARY_COMPLETION,
			QuestionGroupEntityQuestionType.LISTENING_SENTENCE_COMPLETION,
			QuestionGroupEntityQuestionType.LISTENING_NOTE_COMPLETION,
			QuestionGroupEntityQuestionType.LISTENING_TABLE_COMPLETION,
			QuestionGroupEntityQuestionType.LISTENING_FLOW_CHART_COMPLETION,
			QuestionGroupEntityQuestionType.LISTENING_FORM_COMPLETION,
		];
		const isGroupCompletionType = (completionTypes as string[]).includes(
			questionType,
		);

		if (isGroupCompletionType && group.questions) {
			return (
				<div
					key={group.id}
					ref={(el) => {
						if (el) {
							group.questions!.forEach((q) => {
								questionRefs.current.set(q.id, el);
							});
						} else {
							group.questions!.forEach((q) => {
								questionRefs.current.delete(q.id);
							});
						}
					}}
					className="rounded-lg p-4"
				>
					<GroupCompletionQuestion
						group={group as never}
						questions={group.questions as never}
						answers={studentAnswersMap}
						onAnswerChange={() => {}}
						disabled={true}
						showCorrectAnswer={true}
					/>
				</div>
			);
		}

		// LISTENING_MATCHING - Use drag and drop interface
		if (
			questionType === QuestionGroupEntityQuestionType.LISTENING_MATCHING &&
			group.questions
		) {
			return (
				<div
					key={group.id}
					ref={(el) => {
						if (el) {
							group.questions!.forEach((q) => {
								questionRefs.current.set(q.id, el);
							});
						} else {
							group.questions!.forEach((q) => {
								questionRefs.current.delete(q.id);
							});
						}
					}}
					className="rounded-lg p-4"
				>
					<ListeningMatchingQuestion
						questions={group.questions as never}
						answers={studentAnswersMap}
						onAnswerChange={() => {}}
						sharedOptions={sharedOptions as never}
						disabled={true}
						showCorrectAnswer={true}
					/>
				</div>
			);
		}

		// Labelling types - use table with radio buttons
		const labellingTypes = [
			QuestionGroupEntityQuestionType.LISTENING_DIAGRAM_LABELLING,
			QuestionGroupEntityQuestionType.LISTENING_PLAN_LABELLING,
			QuestionGroupEntityQuestionType.LISTENING_MAP_LABELLING,
		];
		if ((labellingTypes as string[]).includes(questionType) && group.questions) {
			return (
				<div
					key={group.id}
					ref={(el) => {
						if (el) {
							group.questions!.forEach((q) => {
								questionRefs.current.set(q.id, el);
							});
						} else {
							group.questions!.forEach((q) => {
								questionRefs.current.delete(q.id);
							});
						}
					}}
					className="rounded-lg p-4"
				>
					<DiagramLabellingQuestion
						group={group as never}
						questions={group.questions as never}
						answers={studentAnswersMap}
						onAnswerChange={() => {}}
						disabled={true}
						showCorrectAnswer={true}
					/>
				</div>
			);
		}

		// Individual questions
		return group.questions?.map((question) => {
			const studentAnswer = studentAnswersMap.get(question.id);
			const rawAnswer = studentAnswer?.answer_data?.answer;
			const answerValue = rawAnswer ? (rawAnswer as string | string[]) : null;

			let questionComponent = null;

			switch (questionType) {
				case QuestionGroupEntityQuestionType.LISTENING_MULTIPLE_CHOICE_SINGLE:
					questionComponent = (
						<MultipleChoiceQuestion
							question={question as never}
							answer={answerValue}
							onAnswerChange={() => {}}
							disabled={true}
							showCorrectAnswer={true}
							isMultiSelect={false}
						/>
					);
					break;

				case QuestionGroupEntityQuestionType.LISTENING_MULTIPLE_CHOICE_MULTI:
					questionComponent = (
						<MultipleChoiceQuestion
							question={question as never}
							answer={answerValue}
							onAnswerChange={() => {}}
							disabled={true}
							showCorrectAnswer={true}
							isMultiSelect={true}
						/>
					);
					break;

				case QuestionGroupEntityQuestionType.LISTENING_SENTENCE_COMPLETION:
				case QuestionGroupEntityQuestionType.LISTENING_SHORT_ANSWER:
					questionComponent = (
						<SummaryCompletionQuestion
							question={question as never}
							answer={answerValue as string | null}
							onAnswerChange={() => {}}
							disabled={true}
							showCorrectAnswer={true}
						/>
					);
					break;

				default:
					questionComponent = (
						<div className="text-muted-foreground text-sm">
							{t('Unsupported question type')}: {questionType}
						</div>
					);
					break;
			}

			return (
				<div
					key={question.id}
					ref={(el) => {
						if (el) {
							questionRefs.current.set(question.id, el);
						} else {
							questionRefs.current.delete(question.id);
						}
					}}
					className="rounded-lg px-4"
				>
					{questionComponent}
				</div>
			);
		});
	};

	if (!sections || sections.length === 0) {
		return (
			<Card className="p-8">
				<div className="text-center text-muted-foreground">
					{t('No listening sections available')}
				</div>
			</Card>
		);
	}

	return (
		<div className="flex flex-col h-full">
			{/* Section Header with Audio Player */}
			{currentSection && (
				<div className="pb-4 flex-shrink-0">
					<div className="bg-[#f1f2ec] border border-gray-300 rounded">
						<div className="flex items-center px-6 py-3" style={{ gap: '4%' }}>
							{/* Left: Part title and questions */}
							<div style={{ width: '30%', flexShrink: 0 }}>
								<h2 className="font-bold text-base text-black">
									Part {currentSection.part_number}
								</h2>
								<p className="font-medium text-gray-600">
									{currentSection.title && `${currentSection.title}. `}
									{currentSection.question_groups &&
										currentSection.question_groups.length > 0 &&
										(() => {
											const firstGroup = currentSection.question_groups[0];
											const lastGroup =
												currentSection.question_groups[
													currentSection.question_groups.length - 1
												];
											return `Questions ${firstGroup.question_number_start}-${lastGroup.question_number_end}.`;
										})()}
								</p>
							</div>

							{/* Middle: Audio Player */}
							{test?.audio_file_id && (
								<div style={{ width: '40%', flexShrink: 0 }}>
									<AudioPlayer audioFileId={test.audio_file_id} />
								</div>
							)}

							{/* Right: Empty space */}
							<div style={{ width: '30%', flexShrink: 0 }} />
						</div>
					</div>
				</div>
			)}

			{/* Main content with split panels */}
			<ResizablePanelGroup
				direction="horizontal"
				className="flex-1 w-full overflow-hidden min-h-0 border rounded-lg"
			>
				{/* Left Panel - Section Content/Transcript */}
				<ResizablePanel defaultSize={50} minSize={30}>
					<div className="h-full overflow-y-auto bg-background p-6 pb-24">
						{processedContent ? (
							<div
								ref={contentRef}
								className="prose prose-sm max-w-none dark:prose-invert"
								dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(processedContent) }}
							/>
						) : (
							<div className="text-center text-muted-foreground py-12">
								<p className="italic text-sm">
									{t('No transcript available for this section.')}
								</p>
							</div>
						)}
					</div>
				</ResizablePanel>

				<ResizableHandle withHandle />

				{/* Right Panel - Questions */}
				<ResizablePanel defaultSize={50} minSize={30}>
					<div
						ref={questionsContainerRef}
						className="h-full overflow-y-auto px-2 pb-20"
					>
						{currentSection?.question_groups && (
							<div>
								{currentSection.question_groups.map((group: any) => (
									<div key={group.id} className="space-y-3">
										{![
											QuestionGroupEntityQuestionType.LISTENING_SUMMARY_COMPLETION,
											QuestionGroupEntityQuestionType.LISTENING_SENTENCE_COMPLETION,
											QuestionGroupEntityQuestionType.LISTENING_NOTE_COMPLETION,
											QuestionGroupEntityQuestionType.LISTENING_TABLE_COMPLETION,
											QuestionGroupEntityQuestionType.LISTENING_FLOW_CHART_COMPLETION,
											QuestionGroupEntityQuestionType.LISTENING_FORM_COMPLETION,
										].includes(group.question_type) && (
											<div className="space-y-1 p-4">
												<h2 className="font-bold text-lg pt-4">
													Questions {group.question_number_start}-{group.question_number_end}
												</h2>
												{group.instruction && (
													<div
														className="prose prose-sm italic dark:prose-invert"
														dangerouslySetInnerHTML={{
															__html: DOMPurify.sanitize(group.instruction),
														}}
													/>
												)}
												{group.question_text &&
													![
														QuestionGroupEntityQuestionType.LISTENING_DIAGRAM_LABELLING,
														QuestionGroupEntityQuestionType.LISTENING_PLAN_LABELLING,
														QuestionGroupEntityQuestionType.LISTENING_MAP_LABELLING,
													].includes(group.question_type) && (
														<div
															className="prose prose-sm dark:prose-invert"
															dangerouslySetInnerHTML={{
																__html: DOMPurify.sanitize(group.question_text),
															}}
														/>
													)}
											</div>
										)}

										<div className="space-y-2">{renderQuestionGroup(group)}</div>
									</div>
								))}
							</div>
						)}
					</div>
				</ResizablePanel>
			</ResizablePanelGroup>

			{/* Section Navigation Footer */}
			{sections.length > 1 && (
				<div className="border-t bg-white border-gray-200 flex-shrink-0 mt-4">
					<div className="flex">
						{sections.map((section, idx) => {
							const sectionQuestions =
								section.question_groups?.flatMap((g) => g.questions || []) || [];
							const answeredInSection = sectionQuestions.filter((q) => {
								const answer = studentAnswersMap.get(q.id);
								return answer?.is_correct !== undefined;
							}).length;
							const isActive = currentSectionIndex === idx;

							return (
								<button
									key={section.id}
									type="button"
									onClick={() => setCurrentSectionIndex(idx)}
									className={cn(
										'flex items-center justify-center flex-1 gap-3 px-4 py-3 cursor-pointer min-w-0 overflow-hidden transition-colors',
										isActive
											? 'bg-[rgba(0,0,0,0.05)]'
											: 'bg-[rgba(0,0,0,0)] hover:bg-[rgba(0,0,0,0.05)]',
									)}
								>
									<b className="text-nowrap shrink-0">Part {section.part_number}</b>
									{isActive ? (
										<div className="flex gap-1 overflow-x-auto max-w-full min-w-0 ps-2 pe-2 py-1 overscroll-x-contain [scrollbar-width:thin]">
											{section.question_groups?.flatMap((group) =>
												group.questions?.map((q) => {
													const answer = studentAnswersMap.get(q.id);
													const isCorrect = answer?.is_correct;
													const questionIdx = allQuestions.findIndex((aq) => aq.id === q.id);

													return (
														<button
															key={q.id}
															type="button"
															onClick={(e) => {
																e.stopPropagation();
																goToQuestionByNumber(questionIdx + 1);
															}}
															className={cn(
																'relative transition-all rounded-sm text-sm border px-px min-w-6 shrink-0 flex flex-col items-center justify-center',
																isCorrect === true
																	? 'bg-green-100 border-green-500'
																	: isCorrect === false
																		? 'bg-red-100 border-red-500'
																		: 'bg-white border-gray-200',
															)}
														>
															{q.question_number}
														</button>
													);
												}),
											)}
										</div>
									) : (
										<span className="text-gray-500">
											{answeredInSection} of {sectionQuestions.length}
										</span>
									)}
								</button>
							);
						})}
					</div>
				</div>
			)}

			{/* Explanation Dialog */}
			<Dialog
				open={selectedExplanation !== null}
				onOpenChange={(open) => !open && setSelectedExplanation(null)}
			>
				<DialogContent className="max-w-2xl">
					<DialogHeader>
						<DialogTitle>
							Question {selectedExplanation?.questionNumber} - Explanation
						</DialogTitle>
					</DialogHeader>
					<DialogDescription className="prose prose-sm max-w-none dark:prose-invert">
						<div
							dangerouslySetInnerHTML={{
								__html: DOMPurify.sanitize(selectedExplanation?.explanation || ''),
							}}
						/>
					</DialogDescription>
				</DialogContent>
			</Dialog>
		</div>
	);
}
