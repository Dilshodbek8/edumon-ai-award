import type { TestSectionEntity } from '@esm-front/shared';
import {
	handleApiError,
	QuestionGroupEntityQuestionType,
	useStudentHomeworkControllerCreateStudentHomeworkAnswer,
	useStudentHomeworkControllerUpdateStudentHomework,
} from '@esm-front/shared';
import { useFileUrl } from '@esm-front/shared/hooks';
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
	useConfirm,
} from '@esm-front/shared-ui';
import { useQueryClient } from '@tanstack/react-query';
import {
	ArrowLeft,
	Clock,
	Headphones,
	Maximize2,
	PlayCircle,
} from 'lucide-react';
import { TestNavigationFooter } from './test-navigation-footer';
import React, { useCallback, useEffect, useRef } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useBeforeUnload, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTestSessionStore } from '../../../../../../store/test-session-store';
import { useStudentHomeworkStore } from '../../store/student-homework-store';
import {
	DiagramLabellingQuestion,
	GroupCompletionQuestion,
	ListeningMatchingQuestion,
	MultipleChoiceQuestion,
	SharedMultipleChoiceQuestion,
	SummaryCompletionQuestion,
} from './question-types';
import { TestResultsPage } from './test-results-page';

interface Props {
	readonly isDisabled: boolean;
	readonly finishesAt: string;
	readonly hasStudentEarned: boolean;
	readonly sections: TestSectionEntity[];
	readonly onShowReview?: () => void;
	readonly initialView?: 'test' | 'results';
}

export function ListeningTestInterface({
	isDisabled,
	finishesAt,
	hasStudentEarned,
	sections,
	onShowReview,
	initialView = 'test',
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
		setStudentAnswersMap,
		enterFullscreen,
		exitFullscreen,
		resetTestUI,
	} = useStudentHomeworkStore();

	const {
		currentSectionIndex,
		isTestStarted,
		isFullscreen,
		isSubmitting,
		timeLeft,
		showSubmitDialog,
		showResults: storeShowResults,
		studentAnswersMap,
	} = testUI;

	// Use initialView for showResults if provided, otherwise use store
	const showResults = initialView === 'results' || storeShowResults;

	const test = homework?.test;
	const allQuestions = sections.flatMap(
		(section) =>
			section.question_groups?.flatMap((group) => group.questions || []) || [],
	);

	const totalQuestions = allQuestions.length;
	const testDurationInMinutes = homework?.test_duration || 60;
	const testDurationInSeconds = testDurationInMinutes * 60;

	// Local state for component-specific UI (not shared across test types)
	const [activeQuestionId, setActiveQuestionId] = React.useState<string | null>(
		null,
	);
	const [showAudioBackdrop, setShowAudioBackdrop] = React.useState(false);
	const { url: audioUrl } = useFileUrl({ fileId: test?.audio_file_id });

	// Reset test UI state when component mounts
	useEffect(() => {
		// Set initial showResults based on initialView
		if (initialView === 'results') {
			setShowResults(true);
		}
		return () => {
			resetTestUI();
		};
	}, [initialView, setShowResults, resetTestUI]);

	const questionRefs = useRef<Map<string, HTMLDivElement>>(new Map());
	const questionsContainerRef = useRef<HTMLDivElement>(null);
	const audioRef = useRef<HTMLAudioElement>(null);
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

	// Show audio backdrop when test starts (only once)
	useEffect(() => {
		if (finishesAt && test?.audio_file_id && !isTestStarted) {
			setShowAudioBackdrop(true);
		}
	}, [finishesAt, test?.audio_file_id, isTestStarted]);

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

		// Show audio backdrop for Listening tests
		if (test?.audio_file_id) {
			setShowAudioBackdrop(true);
		}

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

	const handlePlayAudio = () => {
		setShowAudioBackdrop(false);
		if (audioRef.current && audioUrl) {
			audioRef.current.play().catch((err) => {
				console.error('Failed to play audio:', err);
				toast.error(t('Failed to play audio'));
			});
		}
	};

	const handleFinishTest = (auto = false) => {
		if (auto) {
			updateStudentHomework({
				data: { has_submitted: true },
				studentHomeworkId: params!.homeworkId!,
			})
				.then(() => {
					endTest();
					toast.info(t('Time is up! Test has been submitted.'));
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
		} catch (err) {
			handleApiError(err);
			setIsSubmitting(false);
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

						setTimeout(() => {
							const questionElement = questionRefs.current.get(targetQuestionId!);
							if (questionElement && questionsContainerRef.current) {
								questionElement.scrollIntoView({
									behavior: 'smooth',
									block: 'start',
								});

								const input = questionElement.querySelector(
									`input[data-question-id="${targetQuestionId}"]`,
								) as HTMLInputElement;
								if (input) {
									setTimeout(() => {
										input.focus();
										input.select();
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

	// Render questions based on type - same logic as Reading
	const renderQuestionGroup = (group: any, sectionContent: string) => {
		if (!group || !group.questions) return null;

		const questionType = group.question_type;
		const sharedOptions = group.shared_options || [];

		// Handle linked questions for MULTIPLE_CHOICE_MULTI
		const hasLinkedQuestions = group.questions.some(
			(q: any) => q.linked_question_id,
		);

		if (
			questionType ===
				QuestionGroupEntityQuestionType.LISTENING_MULTIPLE_CHOICE_MULTI &&
			hasLinkedQuestions
		) {
			const parentQuestions = group.questions.filter(
				(q: any) => !q.linked_question_id,
			);

			return parentQuestions.map((parentQuestion: any) => {
				const linkedQuestions = group.questions.filter(
					(q: any) => q.linked_question_id === parentQuestion.id,
				);

				const allQuestionsInSet = [parentQuestion, ...linkedQuestions];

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
						className="rounded-lg p-4"
					>
						<SharedMultipleChoiceQuestion
							questionGroup={group}
							parentQuestion={parentQuestion}
							linkedQuestions={linkedQuestions}
							answer={answer}
							onAnswerChange={(selectedOptions: string[]) => {
								allQuestionsInSet.forEach((q: any) => {
									handleAnswerChange(q.id, selectedOptions);
								});
							}}
							disabled={isDisabled || hasStudentEarned}
						/>
					</div>
				);
			});
		}

		// Group completion types
		const isGroupCompletionType = [
			QuestionGroupEntityQuestionType.LISTENING_SUMMARY_COMPLETION,
			QuestionGroupEntityQuestionType.LISTENING_SENTENCE_COMPLETION,
			QuestionGroupEntityQuestionType.LISTENING_NOTE_COMPLETION,
			QuestionGroupEntityQuestionType.LISTENING_TABLE_COMPLETION,
			QuestionGroupEntityQuestionType.LISTENING_FLOW_CHART_COMPLETION,
			QuestionGroupEntityQuestionType.LISTENING_FORM_COMPLETION,
		].includes(questionType);

		if (isGroupCompletionType) {
			return (
				<div
					key={group.id}
					ref={(el) => {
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
					className="rounded-lg p-4"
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

		// LISTENING_MATCHING - Use drag and drop interface
		if (questionType === QuestionGroupEntityQuestionType.LISTENING_MATCHING) {
			return (
				<div
					key={group.id}
					ref={(el) => {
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
					className="rounded-lg p-4"
				>
					<ListeningMatchingQuestion
						questions={group.questions}
						answers={studentAnswersMap}
						onAnswerChange={handleAnswerChange}
						sharedOptions={sharedOptions}
						disabled={isDisabled || hasStudentEarned}
						showCorrectAnswer={hasStudentEarned}
					/>
				</div>
			);
		}

		// Labelling types - use table with radio buttons
		// Handle DIAGRAM/PLAN/MAP_LABELLING separately
		if (
			[
				QuestionGroupEntityQuestionType.LISTENING_DIAGRAM_LABELLING,
				QuestionGroupEntityQuestionType.LISTENING_PLAN_LABELLING,
				QuestionGroupEntityQuestionType.LISTENING_MAP_LABELLING,
			].includes(questionType)
		) {
			return (
				<div
					key={group.id}
					ref={(el) => {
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
					className="rounded-lg p-4"
				>
					<DiagramLabellingQuestion
						group={group}
						questions={group.questions}
						answers={studentAnswersMap}
						onAnswerChange={(questionId, answer) =>
							handleAnswerChange(questionId, answer)
						}
						disabled={isDisabled || hasStudentEarned}
						showCorrectAnswer={hasStudentEarned}
					/>
				</div>
			);
		}

		// Individual questions
		return group.questions.map((question: any) => {
			const studentAnswer = studentAnswersMap.get(question.id);
			const answerValue =
				studentAnswer?.answer_data?.answer || studentAnswer?.answer || null;

			let questionComponent = null;

			switch (questionType) {
				case QuestionGroupEntityQuestionType.LISTENING_MULTIPLE_CHOICE_SINGLE:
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

				case QuestionGroupEntityQuestionType.LISTENING_MULTIPLE_CHOICE_MULTI:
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

				case QuestionGroupEntityQuestionType.LISTENING_SENTENCE_COMPLETION:
				case QuestionGroupEntityQuestionType.LISTENING_SHORT_ANSWER:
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
						'rounded-lg px-4 transition-colors',
						isActive && 'bg-primary/5 border border-primary/20',
					)}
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
					{t('No test sections available')}
				</div>
			</Card>
		);
	}

	// Show results page if test is submitted
	if (showResults) {
		// Filter studentAnswers to only include answers from Listening sections
		const listeningQuestionIds = new Set(allQuestions.map((q) => q.id));
		const filteredStudentAnswers =
			studentAnswers?.filter((answer) =>
				listeningQuestionIds.has(answer.test_question_id),
			) || [];

		// Get section IDs from current sections
		const listeningSectionIds = sections.map((section) => section.id);
		// Get skill type from first section (all sections should have same skill type)
		const skillType = sections[0]?.skill_type;

		return (
			<TestResultsPage
				studentAnswers={filteredStudentAnswers}
				totalQuestions={allQuestions.length}
				studentHomework={studentHomework}
				sectionIds={listeningSectionIds}
				skillType={skillType}
				onViewCorrectAnswers={onShowReview}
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
			{/* Header */}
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
							IELTS Academic Listening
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
					{/* Main test interface - Full width for Listening */}
					<div className="flex-1 overflow-hidden">
						<div
							className="h-full overflow-y-auto px-2 pb-20 "
							ref={questionsContainerRef}
						>
							{/* Questions */}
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
												<div className="space-y-3 p-4">
													<h2 className="font-bold text-lg pt-4">
														Questions {group.question_number_start}-
														{group.question_number_end}
													</h2>
													{group.instruction && (
														<div
															className="prose prose-sm italic dark:prose-invert"
															dangerouslySetInnerHTML={{
																__html: group.instruction,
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
																	__html: group.question_text,
																}}
															/>
														)}
												</div>
											)}

											<div className="space-y-2">
												{renderQuestionGroup(group, currentSection.content)}
											</div>
										</div>
									))}
								</div>
							)}
						</div>
					</div>

					{/* Navigation footer - Fixed at bottom */}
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
						accentColor="green"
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

			{/* Audio Backdrop - Full screen overlay for Listening tests */}
			{showAudioBackdrop && isTestStarted && test?.audio_file_id && (
				<div className="fixed inset-0 z-50 bg-[#5a5a5a]/95 flex flex-col items-center justify-center text-center px-4">
					{/* Headphones Icon */}
					<div className="mb-3 sm:mb-4 text-white">
						<Headphones className="h-16 w-16 sm:h-[90px] sm:w-[90px]" />
					</div>

					{/* Instructions */}
					<div className="space-y-2 sm:space-y-3 mb-4 max-w-md sm:max-w-lg">
						<p className="text-sm sm:text-base text-white font-md">
							{t(
								'You will be listening to an audio clip during this test. You will not be permitted to pause or rewind the audio while answering the questions.',
							)}
						</p>
						<p className="text-sm sm:text-md text-white">
							{t('To continue, click Play.')}
						</p>
					</div>

					{/* Play Button */}
					<Button
						onClick={handlePlayAudio}
						size="lg"
						className="gap-2 bg-black hover:bg-black/90 text-white px-10 sm:px-20 py-4 sm:py-6 text-sm sm:text-md"
					>
						<PlayCircle className="h-6 w-6 sm:h-10 sm:w-10" />
						{t('Play')}
					</Button>
				</div>
			)}

			{/* Hidden Audio Element */}
			{audioUrl && (
				<audio ref={audioRef} src={audioUrl} onEnded={() => {}}>
					<track kind="captions" />
				</audio>
			)}
		</Card>
	);
}
