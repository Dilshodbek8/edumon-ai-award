import {
	DndContext,
	type DragEndEvent,
	DragOverlay,
	type DragStartEvent,
} from '@dnd-kit/core';
import type { TestSectionEntity } from '@esm-front/shared';
import {
	handleApiError,
	QuestionGroupEntityQuestionType,
	useStudentHomeworkControllerCreateStudentHomeworkAnswer,
	useStudentHomeworkControllerUpdateStudentHomework,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	Card,
	cn,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	Loader,
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
	useConfirm,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Clock, Maximize2, PlayCircle } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { useBeforeUnload, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTestSessionStore } from '../../../../../../store/test-session-store';
import {
	type IStudentAnswerSchemaType,
	studentAnswerSchema,
} from '../../schema';
import { useStudentHomeworkStore } from '../../store/student-homework-store';
import { ReadingReviewPage } from './reading-review-page';
import {
	GroupCompletionQuestion,
	MatchingHeadingsQuestion,
	MatchingInformationQuestion,
	MultipleChoiceQuestion,
	PassageWithDropZones,
	ReadingMatchingFeaturesQuestion,
	SharedMultipleChoiceQuestion,
	SummaryCompletionQuestion,
	TrueFalseNotGivenQuestion,
	YesNoNotGivenQuestion,
} from './question-types';
import { TestNavigationFooter } from './test-navigation-footer';
import { TestResultsPage } from './test-results-page';

interface Props {
	readonly isDisabled: boolean;
	readonly finishesAt: string;
	readonly hasStudentEarned: boolean;
	readonly sections: TestSectionEntity[];
}

export function IELTSTestInterface({
	isDisabled,
	finishesAt,
	hasStudentEarned,
	sections,
}: Props) {
	const { t } = useTranslation();
	const {
		studentAnswers,
		studentHomework,
		homework,
		testUI,
		setCurrentSectionIndex,
		setCurrentQuestionIndex,
		setIsTestStarted,
		setIsSubmitting,
		setTimeLeft,
		decrementTimeLeft,
		setShowSubmitDialog,
		setShowResults,
		setShowCorrectAnswers,
		setStudentAnswersMap,
		enterFullscreen,
		exitFullscreen,
		resetTestUI,
	} = useStudentHomeworkStore();

	const {
		currentSectionIndex,
		currentQuestionIndex,
		isTestStarted,
		isFullscreen,
		isSubmitting,
		timeLeft,
		showSubmitDialog,
		showResults,
		showCorrectAnswers,
		studentAnswersMap,
	} = testUI;

	// Reset test UI state when component mounts (fresh test start)
	useEffect(() => {
		return () => {
			// Reset on unmount to ensure clean state for next test
			resetTestUI();
		};
	}, [resetTestUI]);

	const allQuestions = sections.flatMap(
		(section) =>
			section.question_groups?.flatMap((group) => group.questions || []) || [],
	);

	const totalQuestions = allQuestions.length;
	const testDurationInMinutes = homework?.test_duration || 60;
	const testDurationInSeconds = testDurationInMinutes * 60;

	const form = useForm<IStudentAnswerSchemaType>({
		resolver: zodResolver(studentAnswerSchema(t)),
		mode: 'onChange',
		defaultValues: {
			test_answer_ids: [],
		},
	});

	// Local state for component-specific UI (not shared across test types)
	const [activeQuestionId, setActiveQuestionId] = React.useState<string | null>(
		null,
	);
	const [activeDragId, setActiveDragId] = React.useState<string | null>(null);

	const questionRefs = useRef<Map<string, HTMLDivElement>>(new Map());
	const questionsContainerRef = useRef<HTMLDivElement>(null);
	const debounceTimers = useRef<Map<string, NodeJS.Timeout>>(new Map());

	const params = useParams<{ homeworkId: string }>();
	const navigate = useNavigate();
	const confirm = useConfirm();
	const queryClient = useQueryClient();

	const postMutation = useStudentHomeworkControllerCreateStudentHomeworkAnswer();
	const { mutateAsync: updateStudentHomework } =
		useStudentHomeworkControllerUpdateStudentHomework();
	const { startTest, endTest } = useTestSessionStore();

	const currentSection = sections[currentSectionIndex];

	// Detect if current section has a Matching Headings question
	const matchingHeadingsGroup = useMemo(() => {
		return currentSection?.question_groups?.find(
			(group) =>
				group.question_type ===
				QuestionGroupEntityQuestionType.READING_MATCHING_HEADINGS,
		);
	}, [currentSection]);

	// Initialize student answers
	useEffect(() => {
		const answersMap = new Map<string, any>();
		studentAnswers?.forEach((answer) => {
			answersMap.set(answer.test_question_id, answer);
		});
		setStudentAnswersMap(answersMap);
	}, [studentAnswers, setStudentAnswersMap]);

	// Helper function to check if an answer is valid (non-empty)
	const isAnswerValid = (answer: any): boolean => {
		if (!answer) return false;
		const answerData = answer.answer_data?.answer || answer.answer;
		if (answerData === null || answerData === undefined) return false;
		if (typeof answerData === 'string') return answerData.trim() !== '';
		if (Array.isArray(answerData)) return answerData.length > 0;
		return true;
	};

	// Count answered questions
	const answeredCount = useMemo(() => {
		return allQuestions.filter((q) => {
			const answer = studentAnswersMap.get(q.id);
			return isAnswerValid(answer);
		}).length;
	}, [allQuestions, studentAnswersMap]);

	// Timer logic
	useEffect(() => {
		if (finishesAt) {
			const calc = () =>
				Math.max(
					0,
					Math.floor((new Date(finishesAt).getTime() - Date.now()) / 1000),
				);

			const initialTime = calc();
			setTimeLeft(initialTime);
			startTest();
			setIsTestStarted(true);

			const id = setInterval(() => {
				const t = calc();
				setTimeLeft(t);
				if (t <= 0) {
					clearInterval(id);
					if (!hasStudentEarned) handleFinishTest(true);
				}
			}, 1000);
			return () => clearInterval(id);
		}

		if (isTestStarted && timeLeft > 0 && !finishesAt) {
			const id = setInterval(() => decrementTimeLeft(), 1000);
			return () => clearInterval(id);
		}

		if (isTestStarted && timeLeft === 0 && !finishesAt && !hasStudentEarned) {
			handleFinishTest();
		}
	}, [finishesAt, isTestStarted, timeLeft, hasStudentEarned]);

	const formatTimeRemaining = () => {
		const m = Math.floor(timeLeft / 60);
		const s = timeLeft % 60;
		return `${m}:${s < 10 ? '0' : ''}${s}`;
	};

	const getTimeStatus = () => {
		const percent = (timeLeft / testDurationInSeconds) * 100;
		if (percent <= 25) return 'danger';
		if (percent <= 50) return 'warning';
		return 'normal';
	};

	const timeStatus = getTimeStatus();

	const handleStartTest = () => {
		if (finishesAt) return;
		startTest();
		setTimeLeft(testDurationInSeconds);
		setIsTestStarted(true);

		// Enter fullscreen mode when test starts
		enterFullscreen();

		updateStudentHomework(
			{
				data: { finishes_after_minutes: testDurationInMinutes },
				studentHomeworkId: params!.homeworkId!,
			},
			{
				onSuccess: () => {
					toast.success(t('Test boshlandi Omad'));
				},
				onError: (err) => {
					handleApiError(err);
				},
			},
		);
	};

	const handleFinishTest = (auto = false) => {
		if (auto) {
			// Time ran out - just mark as submitted and show results
			updateStudentHomework({
				data: { has_submitted: true },
				studentHomeworkId: params!.homeworkId!,
			})
				.then(() => {
					endTest();
					toast.info(t('Time is up! Test has been submitted.'));
					// Don't navigate back - let user see the results
				})
				.catch((err) => {
					handleApiError(err);
				});
			return;
		}
		confirm({
			title: t('Topshirishni yakunlash'),
			body: t('Testni tugatmoqchimisiz? (Tasdiqlaysizmi?)'),
			actionButton: t('Yakunlash'),
			cancelButton: t('Bekor qilish'),
			cancelActionDisabled: true,
		}).then(() => {
			endTest();
			navigate(-1);
		});
	};

	const handleComplete = async () => {
		try {
			setIsSubmitting(true);
			// Mark homework as submitted
			await updateStudentHomework({
				data: { has_submitted: true },
				studentHomeworkId: params!.homeworkId!,
			});

			// Exit fullscreen when submitting
			exitFullscreen();

			endTest();
			toast.success(t('Test submitted successfully'));

			// Show results page instead of navigating away
			setShowResults(true);
			setIsSubmitting(false);
			setShowSubmitDialog(false);
		} catch (err) {
			handleApiError(err);
			setIsSubmitting(false);
		}
	};

	const goToNextQuestion = () => {
		const currentSectionGroups = currentSection?.question_groups || [];
		if (currentQuestionIndex < currentSectionGroups.length - 1) {
			const nextQuestionIndex = currentQuestionIndex + 1;
			setCurrentQuestionIndex(nextQuestionIndex);
			// Set active question to the first question in the next group
			const nextGroup = currentSectionGroups[nextQuestionIndex];
			if (nextGroup?.questions?.[0]) {
				setActiveQuestionId(nextGroup.questions[0].id);
			}
		} else if (currentSectionIndex < sections.length - 1) {
			const nextSectionIndex = currentSectionIndex + 1;
			setCurrentSectionIndex(nextSectionIndex);
			setCurrentQuestionIndex(0);
			// Set active question to the first question in the first group of next section
			const nextSection = sections[nextSectionIndex];
			if (nextSection?.question_groups?.[0]?.questions?.[0]) {
				setActiveQuestionId(nextSection.question_groups[0].questions[0].id);
			}
		}
	};

	const goToPreviousQuestion = () => {
		if (currentQuestionIndex > 0) {
			const prevQuestionIndex = currentQuestionIndex - 1;
			setCurrentQuestionIndex(prevQuestionIndex);
			// Set active question to the first question in the previous group
			const currentSectionGroups = currentSection?.question_groups || [];
			const prevGroup = currentSectionGroups[prevQuestionIndex];
			if (prevGroup?.questions?.[0]) {
				setActiveQuestionId(prevGroup.questions[0].id);
			}
		} else if (currentSectionIndex > 0) {
			const prevSectionIndex = currentSectionIndex - 1;
			setCurrentSectionIndex(prevSectionIndex);
			const prevSection = sections[prevSectionIndex];
			const lastGroupIndex = (prevSection?.question_groups?.length || 1) - 1;
			setCurrentQuestionIndex(lastGroupIndex);
			// Set active question to the first question in the last group of previous section
			if (prevSection?.question_groups?.[lastGroupIndex]?.questions?.[0]) {
				setActiveQuestionId(
					prevSection.question_groups[lastGroupIndex].questions[0].id,
				);
			}
		}
	};

	const goToQuestionByNumber = (questionNumber: number) => {
		let count = 0;
		let targetQuestionId: string | null = null;

		for (let sIdx = 0; sIdx < sections.length; sIdx++) {
			const section = sections[sIdx];
			const groups = section.question_groups || [];
			for (let gIdx = 0; gIdx < groups.length; gIdx++) {
				const group = groups[gIdx];
				const questions = group.questions || [];
				for (let qIdx = 0; qIdx < questions.length; qIdx++) {
					count++;
					if (count === questionNumber) {
						targetQuestionId = questions[qIdx].id;
						setCurrentSectionIndex(sIdx);
						setCurrentQuestionIndex(gIdx);
						setActiveQuestionId(targetQuestionId);

						// Scroll to the question and focus input if it's a completion type
						setTimeout(() => {
							const questionElement = questionRefs.current.get(targetQuestionId!);
							if (questionElement && questionsContainerRef.current) {
								questionElement.scrollIntoView({
									behavior: 'smooth',
									block: 'start',
								});

								// Try to focus the input field for completion-type questions
								const input = questionElement.querySelector(
									`input[data-question-id="${targetQuestionId}"]`,
								) as HTMLInputElement;
								if (input) {
									setTimeout(() => {
										input.focus();
										input.select(); // Also select the text if there is any
									}, 300);
								}
							}
						}, 100);
						return;
					}
				}
			}
		}
	};

	const toggleFullscreen = () => {
		if (!isFullscreen) {
			enterFullscreen();
		} else {
			exitFullscreen();
		}
	};

	useBeforeUnload(() => {
		if (isTestStarted)
			return t('Ish jarayoni saqlanmaydi. Chiqishni tasdiqlaysizmi?');
	});

	// Drag and drop handlers for Matching Headings
	const handleDragStart = (event: DragStartEvent) => {
		setActiveDragId(event.active.id as string);
	};

	const handleDragEnd = (event: DragEndEvent) => {
		const { active, over } = event;

		if (over && active.id !== over.id) {
			// active.id is the heading key (e.g., 'i', 'ii', 'iii')
			// over.id is the question ID
			handleAnswerChange(over.id as string, active.id as string);
		}

		setActiveDragId(null);
	};

	// Handle answer submission with debouncing
	const handleAnswerChange = useCallback(
		(questionId: string, answer: any) => {
			// Update local state immediately for UI responsiveness
			setStudentAnswersMap((prev) => {
				const newMap = new Map(prev);
				const existingAnswer = prev.get(questionId);
				newMap.set(questionId, {
					...existingAnswer,
					answer,
					answer_data: { answer },
					test_question_id: questionId,
				});
				return newMap;
			});

			// Clear existing debounce timer for this question
			const existingTimer = debounceTimers.current.get(questionId);
			if (existingTimer) {
				clearTimeout(existingTimer);
			}

			// Set new debounce timer - wait 500ms after user stops typing
			const timer = setTimeout(() => {
				// Get the latest answer from state when timer fires
				setStudentAnswersMap((prev) => {
					const currentAnswer = prev.get(questionId);

					const payload: any = {
						student_homework_id: params!.homeworkId!,
						test_question_id: questionId,
						answer_data: { answer },
					};

					// If answer already exists, update it instead of creating new one
					if (currentAnswer?.id) {
						payload.id = currentAnswer.id;
					}

					// Submit to backend
					postMutation
						.mutateAsync({ data: payload })
						.then((response) => {
							// Update the map with the response that contains the answer ID
							setStudentAnswersMap((prev) => {
								const newMap = new Map(prev);
								newMap.set(questionId, response as any);
								return newMap;
							});
							queryClient.invalidateQueries({
								queryKey: ['student-homework-result'],
							});
						})
						.catch((err) => {
							handleApiError(err);
						});

					return prev; // Don't modify state in this setter
				});

				debounceTimers.current.delete(questionId);
			}, 500);

			debounceTimers.current.set(questionId, timer);
		},
		[params, postMutation, queryClient, setStudentAnswersMap],
	);

	// Render questions based on type
	const renderQuestionGroup = (group: any, sectionContent: string) => {
		if (!group || !group.questions) return null;

		const questionType = group.question_type;
		const sharedOptions = group.shared_options || [];

		// For MULTIPLE_CHOICE_MULTI with linked questions
		// Group linked questions together: they share text, options, and answers
		// e.g., Q20-21 "Choose TWO": student picks A,B → both Q20 and Q21 get answer [A,B]
		const hasLinkedQuestions = group.questions.some(
			(q: any) => q.linked_question_id,
		);

		if (
			questionType ===
				QuestionGroupEntityQuestionType.READING_MULTIPLE_CHOICE_MULTI &&
			hasLinkedQuestions
		) {
			// Find parent questions (questions without linked_question_id)
			const parentQuestions = group.questions.filter(
				(q: any) => !q.linked_question_id,
			);

			return parentQuestions.map((parentQuestion: any) => {
				// Find all questions linked to this parent
				const linkedQuestions = group.questions.filter(
					(q: any) => q.linked_question_id === parentQuestion.id,
				);

				// All questions in this set (parent + children)
				const allQuestionsInSet = [parentQuestion, ...linkedQuestions];

				// Get answer (should be the same across all linked questions)
				const studentAnswer = studentAnswersMap.get(parentQuestion.id);
				const answer =
					studentAnswer?.answer_data?.answer || studentAnswer?.answer || null;

				return (
					<div
						key={parentQuestion.id}
						ref={(el) => {
							if (el) {
								allQuestionsInSet.forEach((q: any) => {
									questionRefs.current.set(q.id, el);
								});
							} else {
								allQuestionsInSet.forEach((q: any) => {
									questionRefs.current.delete(q.id);
								});
							}
						}}
					>
						<SharedMultipleChoiceQuestion
							questionGroup={group}
							parentQuestion={parentQuestion}
							linkedQuestions={linkedQuestions}
							answer={answer}
							onAnswerChange={(selectedOptions: string[]) => {
								// Only save answer for the parent question
								handleAnswerChange(parentQuestion.id, selectedOptions);
							}}
							disabled={isDisabled || hasStudentEarned}
						/>
					</div>
				);
			});
		}

		// For group completion-type questions (with shared passage), render the entire group at once
		const isGroupCompletionType = [
			QuestionGroupEntityQuestionType.READING_SUMMARY_COMPLETION,
			QuestionGroupEntityQuestionType.READING_NOTE_COMPLETION,
			QuestionGroupEntityQuestionType.READING_TABLE_COMPLETION,
			QuestionGroupEntityQuestionType.READING_FLOW_CHART_COMPLETION,
		].includes(questionType);

		if (isGroupCompletionType) {
			return (
				<div
					key={group.id}
					ref={(el) => {
						// Register all questions in this group with the same ref
						if (el) {
							group.questions.forEach((q: any) => {
								questionRefs.current.set(q.id, el);
							});
						} else {
							group.questions.forEach((q: any) => {
								questionRefs.current.delete(q.id);
							});
						}
					}}
					className="rounded-lg "
				>
					<GroupCompletionQuestion
						group={group}
						questions={group.questions}
						answers={studentAnswersMap}
						onAnswerChange={handleAnswerChange}
						disabled={isDisabled || hasStudentEarned}
						showCorrectAnswer={hasStudentEarned}
					/>
				</div>
			);
		}

		// For MATCHING_HEADINGS, render with special passage layout
		const isMatchingHeadings =
			questionType === QuestionGroupEntityQuestionType.READING_MATCHING_HEADINGS;

		if (isMatchingHeadings) {
			// Build answers map: question_id → heading key
			const headingAnswers = new Map<string, string>();
			group.questions.forEach((q: any) => {
				const studentAnswer = studentAnswersMap.get(q.id);
				const answer =
					studentAnswer?.answer_data?.answer || studentAnswer?.answer || null;
				if (answer) {
					headingAnswers.set(q.id, answer);
				}
			});

			return (
				<div
					key={group.id}
					ref={(el) => {
						// Register all questions with the same ref
						if (el) {
							group.questions.forEach((q: any) => {
								questionRefs.current.set(q.id, el);
							});
						} else {
							group.questions.forEach((q: any) => {
								questionRefs.current.delete(q.id);
							});
						}
					}}
					className="rounded-lg"
				>
					<MatchingHeadingsQuestion
						passageContent={sectionContent}
						questions={group.questions}
						sharedOptions={group.shared_options || []}
						answers={headingAnswers}
						onAnswerChange={(questionId, headingKey) => {
							handleAnswerChange(questionId, headingKey);
						}}
						disabled={isDisabled || hasStudentEarned}
						showCorrectAnswer={hasStudentEarned}
					/>
				</div>
			);
		}

		// For READING_MATCHING_FEATURES, use drag-and-drop interface
		if (
			questionType === QuestionGroupEntityQuestionType.READING_MATCHING_FEATURES
		) {
			return (
				<div
					key={group.id}
					ref={(el) => {
						// Register all questions in this group with the same ref
						if (el) {
							group.questions.forEach((q: any) => {
								questionRefs.current.set(q.id, el);
							});
						} else {
							group.questions.forEach((q: any) => {
								questionRefs.current.delete(q.id);
							});
						}
					}}
					className="rounded-lg"
				>
					<ReadingMatchingFeaturesQuestion
						questions={group.questions}
						answers={studentAnswersMap}
						onAnswerChange={handleAnswerChange}
						sharedOptions={sharedOptions}
						groupText={group.question_text}
						instruction={group.instruction}
						questionNumberStart={group.question_number_start}
						questionNumberEnd={group.question_number_end}
						disabled={isDisabled || hasStudentEarned}
						showCorrectAnswer={hasStudentEarned}
					/>
				</div>
			);
		}

		// For other matching-type questions (MATCHING_INFORMATION, MATCHING_SENTENCE_ENDINGS), render as a table
		const isMatchingType = [
			QuestionGroupEntityQuestionType.READING_MATCHING_INFORMATION,
			QuestionGroupEntityQuestionType.READING_MATCHING_SENTENCE_ENDINGS,
		].includes(questionType);

		if (isMatchingType) {
			return (
				<div
					key={group.id}
					ref={(el) => {
						// Register all questions in this group with the same ref
						if (el) {
							group.questions.forEach((q: any) => {
								questionRefs.current.set(q.id, el);
							});
						} else {
							group.questions.forEach((q: any) => {
								questionRefs.current.delete(q.id);
							});
						}
					}}
					className="rounded-lg"
				>
					<table className="w-full table-fixed">
						<thead>
							<tr>
								<th className="w-1/3 text-left"></th>
								{sharedOptions.map((option: any, index: number) => (
									<th
										key={option.optionKey}
										className={`text-center py-2 border-l ${
											index === 0 ? 'border-l-2 border-black' : 'border-black/70'
										}`}
									>
										<span>{option.optionKey}</span>
									</th>
								))}
								<th className="w-24"></th>
							</tr>
						</thead>
						<tbody>
							{group.questions.map((question: any, qIndex: number) => {
								const studentAnswer = studentAnswersMap.get(question.id);
								const answerValue =
									studentAnswer?.answer_data?.answer || studentAnswer?.answer || null;
								const isFirstQuestion = qIndex === 0;

								return (
									<tr key={question.id} className="group/option">
										<MatchingInformationQuestion
											question={question}
											answer={answerValue}
											onAnswerChange={(answer) => handleAnswerChange(question.id, answer)}
											sharedOptions={sharedOptions}
											disabled={isDisabled || hasStudentEarned}
											showCorrectAnswer={hasStudentEarned}
										/>
										<td className="pl-3">
											{/* Placeholder for bookmark or other actions */}
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			);
		}

		// For other question types, render individual questions
		return group.questions.map((question: any) => {
			const studentAnswer = studentAnswersMap.get(question.id);
			const answerValue =
				studentAnswer?.answer_data?.answer || studentAnswer?.answer || null;

			let questionComponent = null;

			switch (questionType) {
				case QuestionGroupEntityQuestionType.READING_TRUE_FALSE_NOT_GIVEN:
					questionComponent = (
						<TrueFalseNotGivenQuestion
							question={question}
							answer={answerValue}
							onAnswerChange={(answer) => handleAnswerChange(question.id, answer)}
							disabled={isDisabled || hasStudentEarned}
							showCorrectAnswer={hasStudentEarned}
						/>
					);
					break;

				case QuestionGroupEntityQuestionType.READING_YES_NO_NOT_GIVEN:
					questionComponent = (
						<YesNoNotGivenQuestion
							question={question}
							answer={answerValue}
							onAnswerChange={(answer) => handleAnswerChange(question.id, answer)}
							disabled={isDisabled || hasStudentEarned}
							showCorrectAnswer={hasStudentEarned}
						/>
					);
					break;

				case QuestionGroupEntityQuestionType.READING_MULTIPLE_CHOICE_SINGLE:
					questionComponent = (
						<MultipleChoiceQuestion
							question={question}
							answer={answerValue}
							onAnswerChange={(answer) => handleAnswerChange(question.id, answer)}
							disabled={isDisabled || hasStudentEarned}
							showCorrectAnswer={hasStudentEarned}
							isMultiSelect={false}
						/>
					);
					break;

				case QuestionGroupEntityQuestionType.READING_MULTIPLE_CHOICE_MULTI:
					questionComponent = (
						<MultipleChoiceQuestion
							question={question}
							answer={answerValue}
							onAnswerChange={(answer) => handleAnswerChange(question.id, answer)}
							disabled={isDisabled || hasStudentEarned}
							showCorrectAnswer={hasStudentEarned}
							isMultiSelect={true}
						/>
					);
					break;

				case QuestionGroupEntityQuestionType.READING_SENTENCE_COMPLETION:
					questionComponent = (
						<SummaryCompletionQuestion
							question={question}
							answer={answerValue}
							onAnswerChange={(answer) => handleAnswerChange(question.id, answer)}
							disabled={isDisabled || hasStudentEarned}
							showCorrectAnswer={hasStudentEarned}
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

			const isActive = activeQuestionId === question.id;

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
					className={cn(
						'rounded-lg p-4 transition-colors',
						isActive && 'bg-primary/5 border border-primary/20',
					)}
				>
					{questionComponent}
				</div>
			);
		});
	};

	// Early return if no sections available (after all hooks)
	if (!sections || sections.length === 0) {
		return (
			<Card className="p-8">
				<div className="text-center text-muted-foreground">
					{t('No test sections available')}
				</div>
			</Card>
		);
	}

	// Show review page if showCorrectAnswers is true
	if (showCorrectAnswers && !showResults) {
		return (
			<ReadingReviewPage
				onBack={() => navigate(-1)}
				onBackToResults={() => {
					setShowCorrectAnswers(false);
					setShowResults(true);
				}}
			/>
		);
	}

	// Show results page if test is submitted
	if (showResults) {
		// Filter studentAnswers to only include answers from Reading sections
		const readingQuestionIds = new Set(allQuestions.map((q) => q.id));
		const filteredStudentAnswers =
			studentAnswers?.filter((answer) =>
				readingQuestionIds.has(answer.test_question_id),
			) || [];

		// Get section IDs from current sections
		const readingSectionIds = sections.map((section) => section.id);
		// Get skill type from first section (all sections should have same skill type)
		const skillType = sections[0]?.skill_type;

		return (
			<TestResultsPage
				studentAnswers={filteredStudentAnswers}
				totalQuestions={allQuestions.length}
				studentHomework={studentHomework}
				sectionIds={readingSectionIds}
				skillType={skillType}
				allQuestions={allQuestions}
				onViewCorrectAnswers={() => {
					setShowResults(false);
					setShowCorrectAnswers(true);
				}}
				onRefetchResults={() => {
					// Invalidate student homework result query to refetch updated scores
					queryClient.invalidateQueries({
						queryKey: [
							'student-homework-result',
							{ homeworkId: params?.homeworkId! },
						],
					});
				}}
			/>
		);
	}

	return (
		<Card isDisabled={isDisabled} className="p-0 h-screen flex flex-col relative">
			<div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0 border-b bg-muted/30 px-3 sm:px-6 py-2 sm:py-3 flex-shrink-0">
				<div className="flex items-center gap-2 sm:gap-4">
					<Button
						variant="ghost"
						size="sm"
						onClick={() => {
							exitFullscreen();
							navigate(-1);
						}}
						className="gap-1 sm:gap-2 px-2 sm:px-3"
					>
						<ArrowLeft className="h-4 w-4" />
						<span className="hidden sm:inline">{t('Orqaga')}</span>
					</Button>
					<div className="flex items-center gap-1 sm:gap-2">
						<Badge variant="outline" className="text-xs sm:text-sm">
							IELTS Academic Reading
						</Badge>
						<span className="text-muted-foreground text-xs sm:text-sm hidden sm:inline">
							ID: {homework?.id?.slice(0, 8)}
						</span>
					</div>
				</div>

				<div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
					{/* Timer */}
					<div
						className={cn(
							'flex items-center gap-1.5 sm:gap-2 rounded-full px-3 sm:px-4 py-1 sm:py-1.5 font-mono font-semibold text-sm sm:text-lg',
							timeStatus === 'danger'
								? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
								: timeStatus === 'warning'
									? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
									: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
						)}
					>
						<Clock
							className={cn(
								'h-4 w-4 sm:h-5 sm:w-5',
								timeStatus === 'danger' && 'animate-pulse',
							)}
						/>
						{isTestStarted ? formatTimeRemaining() : `${testDurationInMinutes}:00`}
					</div>

					{/* Fullscreen toggle */}
					<Button
						variant="ghost"
						size="sm"
						onClick={toggleFullscreen}
						className="hidden sm:flex"
					>
						<Maximize2 className="h-4 w-4" />
					</Button>
				</div>
			</div>

			{currentSection && (
				<div className="px-3 sm:px-6 pt-2 sm:pt-4 flex-shrink-0">
					<div className="bg-[#f1f2ec] border border-gray-300 rounded">
						<div className="w-full px-3 sm:px-6 py-2 sm:py-3">
							<h2 className="font-bold text-sm sm:text-base text-black">
								Part {currentSection.part_number}
							</h2>
							<p className="font-medium text-gray-600 text-xs sm:text-sm">
								{currentSection.title && `${currentSection.title}. `}
								{currentSection.question_groups &&
									currentSection.question_groups.length > 0 &&
									(() => {
										const firstGroup = currentSection.question_groups[0];
										const lastGroup =
											currentSection.question_groups[
												currentSection.question_groups.length - 1
											];
										return `Answer questions ${firstGroup.question_number_start}-${lastGroup.question_number_end}.`;
									})()}
							</p>
						</div>
					</div>
				</div>
			)}

			{!isTestStarted && !finishesAt ? (
				// Start screen
				<div className="flex min-h-[400px] sm:min-h-[600px] items-center justify-center p-4 sm:p-8">
					<Card className="max-w-lg p-4 sm:p-8 text-center">
						<div className="flex flex-col items-center gap-3 sm:gap-4">
							<PlayCircle className="h-12 w-12 sm:h-16 sm:w-16 text-muted-foreground" />
							<h2 className="font-medium text-base sm:text-lg md:text-xl">
								{t('Ready to begin?')}
							</h2>
							<p className="text-muted-foreground text-sm sm:text-base">
								<Trans
									i18nKey="Boshlash uchun 'Testni boshlash' tugmasini bosing. <bold>{{count}}</bold> ta savolga <bold>{{minutes}}</bold> daqiqa vaqt beriladi."
									values={{
										minutes: testDurationInMinutes,
										count: totalQuestions,
									}}
									components={{
										bold: <span className="font-semibold text-foreground" />,
									}}
								/>
							</p>
							<Button
								onClick={handleStartTest}
								className="mt-2 gap-2 w-full sm:w-auto"
								size="default"
							>
								<PlayCircle className="h-4 w-4 sm:h-5 sm:w-5" />
								{t('Testni boshlash')}
							</Button>
						</div>
					</Card>
				</div>
			) : (
				<>
					{/* Main test interface with split panels */}
					<DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
						<ResizablePanelGroup
							direction="horizontal"
							className="flex-1 w-full overflow-hidden min-h-0"
						>
							{/* Left Panel - Reading Passage */}
							<ResizablePanel defaultSize={50} minSize={30}>
								{matchingHeadingsGroup && currentSection?.content ? (
									<PassageWithDropZones
										passageContent={currentSection.content}
										questions={matchingHeadingsGroup.questions || []}
										answers={(() => {
											const headingAnswers = new Map<string, string>();
											matchingHeadingsGroup.questions?.forEach((q: any) => {
												const studentAnswer = studentAnswersMap.get(q.id);
												const answer =
													studentAnswer?.answer_data?.answer ||
													studentAnswer?.answer ||
													null;
												if (answer) {
													headingAnswers.set(q.id, answer);
												}
											});
											return headingAnswers;
										})()}
										sharedOptions={(matchingHeadingsGroup.shared_options || []).filter(
											(opt): opt is { optionKey: string; optionText: string } =>
												typeof opt.optionKey === 'string' &&
												typeof opt.optionText === 'string',
										)}
										onRemove={(questionId) => handleAnswerChange(questionId, '')}
										disabled={isDisabled || hasStudentEarned}
										showCorrectAnswer={hasStudentEarned}
									/>
								) : (
									<div className="h-full overflow-y-auto bg-background px-2 pb-32">
										{currentSection?.content && (
											<div className="minimal-tiptap-editor">
												<div
													className="tiptap ProseMirror px-5 py-4 [&_p.text-node:empty]:min-h-[1.5em]"
													dangerouslySetInnerHTML={{ __html: currentSection.content }}
												/>
											</div>
										)}
									</div>
								)}
							</ResizablePanel>

							<ResizableHandle withHandle />

							{/* Right Panel - Questions */}
							<ResizablePanel defaultSize={50} minSize={30}>
								<div
									className="h-full overflow-y-auto p-4 pb-20"
									ref={questionsContainerRef}
								>
									{currentSection?.question_groups && (
										<div>
											{currentSection.question_groups.map((group: any) => (
												<div key={group.id} className="space-y-3">
													{/* For group completion-type questions and matching features, the component handles everything */}
													{![
														QuestionGroupEntityQuestionType.READING_SUMMARY_COMPLETION,
														QuestionGroupEntityQuestionType.READING_NOTE_COMPLETION,
														QuestionGroupEntityQuestionType.READING_TABLE_COMPLETION,
														QuestionGroupEntityQuestionType.READING_FLOW_CHART_COMPLETION,
														QuestionGroupEntityQuestionType.READING_MATCHING_FEATURES,
													].includes(group.question_type) && (
														<div className="space-y-3">
															<h3 className="font-bold text-lg">
																Questions {group.question_number_start}-
																{group.question_number_end}
															</h3>
															{group.instruction && (
																<div
																	className="prose prose-sm italic dark:prose-invert"
																	dangerouslySetInnerHTML={{
																		__html: group.instruction,
																	}}
																/>
															)}
															{group.question_text && (
																<div
																	className="prose prose-sm dark:prose-invert"
																	dangerouslySetInnerHTML={{
																		__html: group.question_text,
																	}}
																/>
															)}
														</div>
													)}

													{/* Render questions based on type */}
													<div className="space-y-4">
														{renderQuestionGroup(group, currentSection.content)}
													</div>
												</div>
											))}
										</div>
									)}
								</div>
							</ResizablePanel>
						</ResizablePanelGroup>

						{/* Drag Overlay for Matching Headings */}
						{matchingHeadingsGroup && (
							<DragOverlay>
								{activeDragId ? (
									<div className="rounded border-2 border-blue-500 bg-white p-3 text-sm shadow-lg">
										<span className="mr-2 font-mono font-semibold">
											{
												matchingHeadingsGroup.shared_options?.find(
													(opt: any) => opt.optionKey === activeDragId,
												)?.optionKey
											}
											.
										</span>
										<span>
											{
												matchingHeadingsGroup.shared_options?.find(
													(opt: any) => opt.optionKey === activeDragId,
												)?.optionText
											}
										</span>
									</div>
								) : null}
							</DragOverlay>
						)}
					</DndContext>

					<TestNavigationFooter
						sections={sections}
						currentSectionIndex={currentSectionIndex}
						activeQuestionId={activeQuestionId || undefined}
						studentAnswersMap={studentAnswersMap}
						onSectionClick={(idx) => {
							setCurrentSectionIndex(idx);
							setCurrentQuestionIndex(0);
						}}
						onQuestionClick={(questionId, _sectionIdx, _questionIdx) => {
							const questionIdx = allQuestions.findIndex((q) => q.id === questionId);
							if (questionIdx !== -1) {
								goToQuestionByNumber(questionIdx + 1);
							}
						}}
						onSubmitClick={() => setShowSubmitDialog(true)}
						isAnswerValid={isAnswerValid}
						accentColor="blue"
					/>

					{/* Submit Confirmation Dialog */}
					<Dialog
						open={showSubmitDialog}
						onOpenChange={(open) => !isSubmitting && setShowSubmitDialog(open)}
					>
						<DialogContent>
							{isSubmitting ? (
								<div className="flex flex-col items-center justify-center py-8">
									<Loader />
									<p className="mt-4 text-sm text-gray-600">
										{t('Submitting your test...')}
									</p>
								</div>
							) : (
								<>
									<DialogHeader>
										<DialogTitle>{t('Submit test')}</DialogTitle>
										<DialogDescription>
											{t(
												'Are you sure you want to submit your test? Once submitted, you will see the answers and cannot continue the test.',
											)}
										</DialogDescription>
									</DialogHeader>
									<DialogFooter>
										<Button variant="outline" onClick={() => setShowSubmitDialog(false)}>
											{t('Cancel')}
										</Button>
										<Button
											onClick={() => {
												handleComplete();
											}}
										>
											{t('Submit test')}
										</Button>
									</DialogFooter>
								</>
							)}
						</DialogContent>
					</Dialog>
				</>
			)}
		</Card>
	);
}
