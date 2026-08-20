import type {
	CreateStudentAnswerDto,
	TestSectionEntity,
} from '@esm-front/shared';
import {
	handleApiError,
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
	MinimalTiptapEditor,
	ResizableHandle,
	ResizablePanel,
	ResizablePanelGroup,
	useConfirm,
} from '@esm-front/shared-ui';
import { useQueryClient } from '@tanstack/react-query';
import {
	ArrowLeft,
	CheckCircle,
	Clock,
	FileText,
	Maximize2,
	PlayCircle,
} from 'lucide-react';
import React, { useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTestSessionStore } from '../../../../../../store/test-session-store';
import { useStudentHomeworkStore } from '../../store/student-homework-store';
import { WritingResultsPage } from './writing-results-page';
import { WritingReviewPage } from './writing-review-page';

interface Props {
	readonly isDisabled: boolean;
	readonly finishesAt: string;
	readonly hasStudentEarned: boolean;
	readonly sections: TestSectionEntity[];
	readonly onBackToSkillSelection?: () => void;
}

// Count words in text (moved outside component to avoid stale closure issues)
const countWords = (text: string): number => {
	if (!text) return 0;
	// Strip HTML tags
	const strippedText = text.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
	const words = strippedText.trim().split(/\s+/).filter(Boolean);
	return words.length;
};

export function WritingTestInterface({
	isDisabled,
	finishesAt,
	hasStudentEarned,
	sections,
	onBackToSkillSelection,
}: Props) {
	const { t } = useTranslation();
	const {
		studentAnswers,
		studentHomework,
		homework,
		testUI,
		setCurrentSectionIndex,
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
		showResults,
		studentAnswersMap,
	} = testUI;

	const test = homework?.test;
	const allQuestions = sections.flatMap(
		(section) =>
			section.question_groups?.flatMap((group) => group.questions || []) || [],
	);

	const totalQuestions = allQuestions.length;
	const testDurationInMinutes = homework?.test_duration || 60;
	const testDurationInSeconds = testDurationInMinutes * 60;

	// Local state for component-specific UI (not shared across test types)
	const [showReview, setShowReview] = React.useState(false);
	const [wordCounts, setWordCounts] = React.useState<Map<string, number>>(
		new Map(),
	);

	// Reset test UI state when component mounts
	useEffect(() => {
		return () => {
			resetTestUI();
		};
	}, [resetTestUI]);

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
	const isTask1 = currentSection?.part_number === 1;

	// Get current question (Writing has 1 question per section typically)
	const currentQuestionGroup = currentSection?.question_groups?.[0];
	const currentQuestion = currentQuestionGroup?.questions?.[0];

	// Initialize student answers
	useEffect(() => {
		const answersMap = new Map<string, any>();
		studentAnswers?.forEach((answer) => {
			answersMap.set(answer.test_question_id, answer);
		});
		setStudentAnswersMap(answersMap);
	}, [studentAnswers, setStudentAnswersMap]);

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
			updateStudentHomework({
				data: { has_submitted: true },
				studentHomeworkId: params!.homeworkId!,
			})
				.then(() => {
					endTest();
					toast.info(t('Time is up! Test has been submitted.'));
					setShowResults(true);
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
			setShowResults(true);
			setIsSubmitting(false);
		} catch (err) {
			handleApiError(err);
			setIsSubmitting(false);
		}
	};

	// Handle answer change with debounce
	const handleAnswerChange = useCallback(
		(questionId: string, answer: string) => {
			// Update word count
			const count = countWords(answer);
			setWordCounts((prev) => new Map(prev).set(questionId, count));

			// Update local state immediately
			setStudentAnswersMap((prev) => {
				const newMap = new Map(prev);
				const existing = newMap.get(questionId);
				newMap.set(questionId, {
					...existing,
					test_question_id: questionId,
					text_answer: answer,
				});
				return newMap;
			});

			// Debounce API call
			const existingTimer = debounceTimers.current.get(questionId);
			if (existingTimer) {
				clearTimeout(existingTimer);
			}

			const timer = setTimeout(() => {
				const payload: Partial<CreateStudentAnswerDto> = {
					student_homework_id: params!.homeworkId!,
					test_question_id: questionId,
					text_answer: answer,
				};

				postMutation
					.mutateAsync({ data: payload as CreateStudentAnswerDto })
					.catch((err) => {
						handleApiError(err);
					});
			}, 1000);

			debounceTimers.current.set(questionId, timer);
		},
		[params, postMutation],
	);

	// Get current answer
	const getCurrentAnswer = (questionId: string): string => {
		const answer = studentAnswersMap.get(questionId);
		return answer?.text_answer || '';
	};

	// Get word count for question
	const getWordCount = (questionId: string): number => {
		if (wordCounts.has(questionId)) {
			return wordCounts.get(questionId) || 0;
		}
		const answer = getCurrentAnswer(questionId);
		return countWords(answer);
	};

	// Get minimum words requirement
	const getMinWords = (question: any, sectionPartNumber?: number): number => {
		const isTaskOne =
			sectionPartNumber !== undefined ? sectionPartNumber === 1 : isTask1;
		return question?.question_config?.minWords || (isTaskOne ? 150 : 250);
	};

	// Toggle fullscreen
	const toggleFullscreen = () => {
		if (!isFullscreen) {
			enterFullscreen();
		} else {
			exitFullscreen();
		}
	};

	// Show review page
	if (showReview) {
		return (
			<WritingReviewPage
				sections={sections}
				studentAnswersMap={studentAnswersMap}
				onBackToResults={() => {
					setShowReview(false);
					setShowResults(true);
				}}
			/>
		);
	}

	// Show results page
	if (showResults) {
		return (
			<WritingResultsPage
				sections={sections}
				studentAnswersMap={studentAnswersMap}
				onViewReview={() => setShowReview(true)}
				onAllSections={onBackToSkillSelection}
			/>
		);
	}

	// Start screen
	if (!isTestStarted && !finishesAt) {
		return (
			<Card className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
				<div className="text-center max-w-2xl w-full">
					<div className="mb-6 sm:mb-8">
						<div className="inline-flex items-center justify-center w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-purple-100 text-purple-600 mb-4 sm:mb-6">
							<FileText className="h-7 w-7 sm:h-10 sm:w-10" />
						</div>
						<h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 sm:mb-4">
							IELTS Writing Test
						</h1>
						<p className="text-muted-foreground text-sm sm:text-base md:text-lg mb-4 sm:mb-6">
							{t('You are about to start the IELTS Writing test.')}
						</p>
					</div>

					<div className="bg-muted/50 rounded-lg p-4 sm:p-6 mb-6 sm:mb-8 text-left">
						<h3 className="font-semibold mb-3 sm:mb-4 text-sm sm:text-base">
							{t('Test Information')}
						</h3>
						<div className="space-y-2 sm:space-y-3 text-sm sm:text-base">
							<div className="flex justify-between">
								<span className="text-muted-foreground">{t('Total Tasks')}:</span>
								<span className="font-medium">{sections.length}</span>
							</div>
							<div className="flex justify-between">
								<span className="text-muted-foreground">{t('Duration')}:</span>
								<span className="font-medium">{testDurationInMinutes} minutes</span>
							</div>
							{sections.map((section, idx) => (
								<div key={section.id} className="flex justify-between">
									<span className="text-muted-foreground">Task {idx + 1}:</span>
									<span className="font-medium">
										{section.part_number === 1 ? '150+ words' : '250+ words'}
									</span>
								</div>
							))}
						</div>
					</div>

					<Button
						size="default"
						onClick={handleStartTest}
						disabled={isDisabled}
						className="gap-2 w-full sm:w-auto"
					>
						<PlayCircle className="h-4 w-4 sm:h-5 sm:w-5" />
						{t('Start Test')}
					</Button>
				</div>
			</Card>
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
							IELTS Academic Writing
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

			{/* Section Info Bar */}
			{currentSection && (
				<div className="px-3 sm:px-6 pt-2 sm:pt-4 flex-shrink-0">
					<div className="bg-[#f1f2ec] border border-gray-300 rounded">
						<div className="w-full px-3 sm:px-6 py-2 sm:py-3">
							<h2 className="font-bold text-sm sm:text-base text-black">
								Task {currentSection.part_number}
							</h2>
							<p className="font-medium text-gray-600 text-xs sm:text-sm">
								{currentSection.title && `${currentSection.title}. `}
								{isTask1 ? 'Write at least 150 words.' : 'Write at least 250 words.'}
							</p>
						</div>
					</div>
				</div>
			)}

			{/* Main Split Panel Content */}
			<ResizablePanelGroup
				direction="horizontal"
				className="flex-1 w-full overflow-hidden min-h-0"
			>
				{/* Left Panel - Task Prompt/Question */}
				<ResizablePanel defaultSize={50} minSize={30}>
					<div className="h-full overflow-y-auto bg-background px-2 pb-32">
						{/* Task 1: Instruction before content (graph/image) */}
						{isTask1 && currentQuestionGroup?.instruction && (
							<div
								className="prose prose-sm max-w-none px-5 py-4"
								dangerouslySetInnerHTML={{ __html: currentQuestionGroup.instruction }}
							/>
						)}

						{/* Task Content (includes image/graph for Task 1) */}
						{currentSection?.content && (
							<div className="minimal-tiptap-editor">
								<div
									className="tiptap ProseMirror px-5 py-4 [&_p.text-node:empty]:min-h-[1.5em]"
									dangerouslySetInnerHTML={{ __html: currentSection.content }}
								/>
							</div>
						)}

						{/* Task 2: Instruction after content */}
						{!isTask1 && currentQuestionGroup?.instruction && (
							<div
								className="prose prose-sm max-w-none px-5 py-4"
								dangerouslySetInnerHTML={{ __html: currentQuestionGroup.instruction }}
							/>
						)}
					</div>
				</ResizablePanel>

				<ResizableHandle withHandle />

				{/* Right Panel - Writing Editor */}
				<ResizablePanel defaultSize={50} minSize={30}>
					<div className="h-full overflow-y-auto p-4 pb-20 flex flex-col">
						{!currentQuestion && (
							<div className="text-center text-muted-foreground p-4">
								{t('No question found for this section')}
							</div>
						)}
						{currentQuestion && (
							<>
								{/* Word Count Info */}
								<div className="flex items-center justify-between bg-muted/50 rounded-lg px-4 py-3 mb-4">
									<div className="text-sm text-muted-foreground">
										{isTask1
											? t('Write at least 150 words')
											: t('Write at least 250 words')}
									</div>
									<div
										className={cn(
											'font-medium',
											getWordCount(currentQuestion.id) >=
												getMinWords(currentQuestion, currentSection?.part_number)
												? 'text-green-600'
												: 'text-amber-600',
										)}
									>
										{getWordCount(currentQuestion.id)} /{' '}
										{getMinWords(currentQuestion, currentSection?.part_number)} words
										{getWordCount(currentQuestion.id) >=
											getMinWords(currentQuestion, currentSection?.part_number) && (
											<CheckCircle className="inline-block ml-2 h-4 w-4" />
										)}
									</div>
								</div>

								{/* Writing Editor */}
								<div className="border rounded-lg overflow-hidden flex-1">
									<MinimalTiptapEditor
										key={currentQuestion.id}
										value={getCurrentAnswer(currentQuestion.id)}
										onChange={(content) =>
											handleAnswerChange(currentQuestion.id, content as string)
										}
										className="min-h-[500px] h-full border-0"
										editorContentClassName="overflow-auto h-full"
										placeholder={
											isTask1
												? t(
														'Start writing your response here. Describe the main features of the graph/chart/diagram...',
													)
												: t(
														'Start writing your essay here. Present your arguments and support them with examples...',
													)
										}
										editorClassName="focus:outline-none px-5 py-4 min-h-[500px]"
										hideToolbar={false}
									/>
								</div>
							</>
						)}
					</div>
				</ResizablePanel>
			</ResizablePanelGroup>

			{/* Navigation footer - Fixed at bottom */}
			<div className="fixed bottom-0 left-0 right-0 border-t bg-white border-gray-200 z-20">
				<div className="flex text-xs sm:text-sm">
					{sections.map((section, idx) => {
						const sectionQuestion = section.question_groups?.[0]?.questions?.[0];
						const wordCount = sectionQuestion ? getWordCount(sectionQuestion.id) : 0;
						const minWords = sectionQuestion
							? getMinWords(sectionQuestion, section.part_number)
							: section.part_number === 1
								? 150
								: 250;
						const isAnswered = wordCount >= minWords;
						const isActive = currentSectionIndex === idx;

						return (
							<button
								key={section.id}
								type="button"
								onClick={() => setCurrentSectionIndex(idx)}
								className={cn(
									'flex items-center justify-center outline-2 active:outline-blue-400 flex-1 gap-1 sm:gap-3 px-2 sm:px-4 py-3 sm:py-4 cursor-pointer min-w-0 overflow-hidden',
									isActive
										? 'bg-[rgba(0,0,0,0.05)]'
										: 'bg-[rgba(0,0,0,0)] hover:bg-[rgba(0,0,0,0.05)]',
								)}
							>
								<b className="text-nowrap shrink-0 text-xs sm:text-sm">
									Task {section.part_number}
								</b>
								<span
									className={cn(
										'text-xs sm:text-sm',
										isAnswered ? 'text-green-600' : 'text-gray-500',
									)}
								>
									<span className="hidden sm:inline">
										{wordCount} / {minWords} words
									</span>
									<span className="sm:hidden">
										{wordCount}/{minWords}
									</span>
									{isAnswered && <CheckCircle className="inline-block ml-1 h-3 w-3" />}
								</span>
							</button>
						);
					})}
					<button
						type="button"
						onClick={() => setShowSubmitDialog(true)}
						className="w-12 sm:w-20 flex items-center justify-center group transition-colors bg-gray-100 text-foreground border-border hover:bg-gray-200"
						title="Submit test"
					>
						<CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-black" />
					</button>
				</div>
			</div>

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
										'Are you sure you want to submit your test? Once submitted, your writing will be reviewed by a teacher.',
									)}
								</DialogDescription>
							</DialogHeader>
							<DialogFooter>
								<Button variant="outline" onClick={() => setShowSubmitDialog(false)}>
									{t('Cancel')}
								</Button>
								<Button onClick={handleComplete}>{t('Submit test')}</Button>
							</DialogFooter>
						</>
					)}
				</DialogContent>
			</Dialog>
		</Card>
	);
}
