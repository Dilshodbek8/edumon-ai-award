import type {
	StudentHomeworkDetailDto,
	StudentHomeworkTestQuestionDto,
} from '@esm-front/shared';
import {
	handleApiError,
	useStudentHomeworkControllerCreateStudentHomeworkAnswer,
	useStudentHomeworkControllerUpdateStudentHomework,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	cn,
	Progress,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
	useConfirm,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import {
	AlertCircle,
	ArrowLeft,
	ArrowRight,
	Award,
	CheckCircle2,
	Clock,
	FileQuestion,
	PlayCircle,
	XCircle,
} from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Trans, useTranslation } from 'react-i18next';
import { useBeforeUnload, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useStudentStore } from '../../../../../../store/student-store';
import { useTestSessionStore } from '../../../../../../store/test-session-store';
import {
	type IStudentAnswerSchemaType,
	studentAnswerSchema,
} from '../../schema';
import { useStudentHomeworkStore } from '../../store/student-homework-store';
import { DISPLAY_FONT, HomeworkCanvas } from '../homework-canvas';
import { TeacherFeedbackCard } from '../teacher-feedback-card';
import { FillInBlankQuestion } from './FillInBlankQuestion';
import { FillInBlankResultDisplay } from './FillInBlankResultDisplay';
import { MultipleChoiceQuestion } from './MultipleChoiceQuestion';
import { MultipleChoiceResultDisplay } from './MultipleChoiceResultDisplay';
import { evaluateQuestion } from './evaluate-question';

interface Props {
	readonly homework: StudentHomeworkDetailDto;
	readonly isDisabled: boolean;
	readonly finishesAt: string;
	readonly hasStudentEarned: boolean;
	/** The full StudentHomework row (score/feedback/graded_at), passed straight
	 *  from the page so the graded feedback never depends on store timing. */
	readonly studentHomework?: unknown;
}

const QUESTIONS_PER_PAGE = 6;

export function QuizInterface({
	homework,
	isDisabled,
	finishesAt,
	hasStudentEarned,
	studentHomework,
}: Props) {
	const { t } = useTranslation();
	const {
		studentAnswers: actualAnswers,
		backUrl,
		studentHomework: storeStudentHomework,
	} = useStudentHomeworkStore();
	const { studentData } = useStudentStore();

	// Teacher's grade/feedback live on the StudentHomework row. Prefer the prop
	// (passed straight from the page's fetched data) and fall back to the store,
	// so the feedback never depends on store-population timing. graded_at is the
	// authoritative "graded" signal — a legitimate 0 still counts.
	const sh = (studentHomework ?? storeStudentHomework) as
		| { graded_at?: string | Date | null; score?: number; feedback?: string }
		| undefined;
	const isGraded = Boolean(sh?.graded_at);
	const teacherScore = sh?.score;
	const teacherFeedback = sh?.feedback;

	const questions = homework?.test?.questions || [];
	const totalQuestions = questions.length;

	const form = useForm<IStudentAnswerSchemaType>({
		resolver: zodResolver(studentAnswerSchema(t)),
		mode: 'onChange',
		defaultValues: {
			test_answer_ids: [],
		},
	});

	const answersMap = useMemo(() => {
		return new Map(
			actualAnswers?.map((a) => [
				a.test_question_id,
				(a.answer_data as any)?.selectedAnswers?.[0] || '',
			]) || [],
		);
	}, [actualAnswers]);

	useEffect(() => {
		const vals = questions?.map((q) => answersMap?.get(q?.id) ?? '');
		form.setValue('test_answer_ids', vals);

		// Initialize blank answers from existing student answers
		const initialBlanks: Record<string, Record<string, string>> = {};
		actualAnswers?.forEach((answer) => {
			// Cache answer ID for this question
			answerIdsRef.current[answer.test_question_id] = answer.id;

			if (answer.answer_data) {
				const blanks = (answer.answer_data as any)?.blanks || [];
				const blankMap: Record<string, string> = {};
				blanks.forEach((blank: any) => {
					blankMap[blank.id] = blank.answer || '';
				});
				initialBlanks[answer.test_question_id] = blankMap;
			}
		});
		setBlankAnswers(initialBlanks);
	}, [actualAnswers]);

	const answersArray = useWatch({
		control: form.control,
		name: 'test_answer_ids',
	});

	const postMutation = useStudentHomeworkControllerCreateStudentHomeworkAnswer();
	const [hasSubmitted] = useQueryState('hasSubmitted', parseAsString);

	function parseBoolean(value: string | null) {
		return value === 'true';
	}

	const [homeworkSubmitted, setHomeworkSubmitted] = useState(
		parseBoolean(hasSubmitted),
	);
	const { mutateAsync: updateStudentHomework } =
		useStudentHomeworkControllerUpdateStudentHomework();

	const [currentPage, setCurrentPage] = useState(0);
	const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null);
	const [timeLeft, setTimeLeft] = useState<number>(0); // seconds
	const [isTestStarted, setIsTestStarted] = useState(false);
	const [blankAnswers, setBlankAnswers] = useState<
		Record<string, Record<string, string>>
	>({});

	// Track pending mutations to prevent duplicate submissions
	const pendingMutationsRef = useRef<Set<string>>(new Set());

	// Track answer IDs for each question to prevent duplicates
	const answerIdsRef = useRef<Record<string, string>>({});

	const params = useParams<{ homeworkId: string }>();
	const navigate = useNavigate();
	// After submitting, return to the group page anchored at this theme.
	const goBack = () => {
		if (backUrl) navigate(backUrl);
		else navigate(-1);
	};
	const confirm = useConfirm();
	const questionRefs = useRef<(HTMLDivElement | null)[]>([]);

	const totalPages = Math.ceil(totalQuestions / QUESTIONS_PER_PAGE);
	const startIndex = currentPage * QUESTIONS_PER_PAGE;
	const visibleQuestions = questions.slice(
		startIndex,
		startIndex + QUESTIONS_PER_PAGE,
	);

	// A question counts as answered if its MCQ option is chosen, or — for
	// fill-in-blank — every configured blank holds a non-empty answer. Shared by
	// the progress counter AND the question navigator so they never disagree.
	const isQuestionAnswered = useCallback(
		(q: StudentHomeworkTestQuestionDto, globalIndex: number) => {
			const questionType = (q as any).question_type;
			if (questionType === 'FILL_IN_BLANK') {
				const questionBlanks = blankAnswers[q.id];
				const configBlanks = (q as any).question_config?.blanks || [];
				if (configBlanks.length === 0) return false; // nothing to answer
				return configBlanks.every((blank: any) => {
					const answer = questionBlanks?.[blank.id];
					return answer && answer.trim() !== '';
				});
			}
			return Boolean(answersArray?.[globalIndex]);
		},
		[answersArray, blankAnswers],
	);

	const answeredCount = useMemo(
		() =>
			questions.reduce((n, q, idx) => n + (isQuestionAnswered(q, idx) ? 1 : 0), 0),
		[questions, isQuestionAnswered],
	);

	const completionPercentage = totalQuestions
		? (answeredCount / totalQuestions) * 100
		: 0;
	const isTestCompleted = totalQuestions > 0 && answeredCount === totalQuestions;

	// Once results are revealed (time up / graded), grade each question so the
	// navigator can mark correct vs wrong and show a correct-count summary.
	const correctnessByIndex = useMemo(
		() =>
			hasStudentEarned
				? questions.map((q) => evaluateQuestion(q, actualAnswers).isCorrect)
				: null,
		[hasStudentEarned, questions, actualAnswers],
	);
	const correctCount = correctnessByIndex
		? correctnessByIndex.filter(Boolean).length
		: 0;

	const testDurationInMinutes = homework?.test_duration || 0;
	const testDurationInSeconds = testDurationInMinutes * 60;

	const { startTest, endTest } = useTestSessionStore();

	useEffect(() => {
		if (homeworkSubmitted) {
			endTest();
			setTimeLeft(testDurationInSeconds);
			return;
		}

		if (hasStudentEarned) {
			endTest();
			return;
		}

		if (finishesAt) {
			const calc = () =>
				Math.max(
					0,
					Math.floor((new Date(finishesAt).getTime() - Date.now()) / 1000),
				);

			setTimeLeft(calc());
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

		// Regular countdown after manual start
		if (isTestStarted && timeLeft > 0) {
			const id = setInterval(() => setTimeLeft((p) => p - 1), 1000);
			return () => clearInterval(id);
		}

		// Time is up on a manually-started test → auto-submit (no confirm dialog),
		// matching the finishesAt branch above.
		if (isTestStarted && timeLeft === 0 && !homeworkSubmitted)
			handleFinishTest(true);
	}, [finishesAt, isTestStarted, timeLeft, homeworkSubmitted]);

	const formatTimeRemaining = () => {
		const m = Math.floor(timeLeft / 60);
		const s = timeLeft % 60;
		return `${m}:${s < 10 ? '0' : ''}${s}`;
	};

	const goToPreviousPage = () => setCurrentPage((p) => Math.max(0, p - 1));
	const goToNextPage = () =>
		setCurrentPage((p) => Math.min(totalPages - 1, p + 1));

	const goToQuestion = (n: number) => {
		const page = Math.floor((n - 1) / QUESTIONS_PER_PAGE);
		setCurrentPage(page);
		if (questionRefs.current[n - 1]) {
			questionRefs.current[n - 1]?.scrollIntoView({
				behavior: 'smooth',
				block: 'center',
			});
		}
		setActiveCardIndex(n - 1);
	};

	const queryClient = useQueryClient();

	const handleStartTest = () => {
		if (finishesAt) return;
		startTest();
		setTimeLeft(testDurationInSeconds);
		setIsTestStarted(true);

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

	const handleFinishTest = async (auto = false) => {
		if (auto) {
			// Time is up — auto-submit so has_submitted is set on the backend.
			await submitHomework();
			endTest();
			setHomeworkSubmitted(true);
			goBack();
			return;
		}
		confirm({
			title: t('Topshirishni yakunlash'),
			body: t('Testni tugatmoqchimisiz? (Tasdiqlaysizmi?)'),
			actionButton: t('Yakunlash'),
			cancelButton: t('Bekor qilish'),
			cancelActionDisabled: true,
		}).then(async () => {
			if (!(await submitHomework())) return;
			endTest();
			setHomeworkSubmitted(true);
			goBack();
		});
	};

	useBeforeUnload(() => {
		if (isTestStarted)
			return t('Ish jarayoni saqlanmaydi. Chiqishni tasdiqlaysizmi?');
	});

	const getTimeStatus = () => {
		const percent = (timeLeft / testDurationInSeconds) * 100;
		if (percent <= 25) return 'danger';
		if (percent <= 50) return 'warning';
		return 'normal';
	};

	const timeStatus = getTimeStatus();

	function handleSelectAnswer(
		value: string,
		q: StudentHomeworkTestQuestionDto,
		questionIndex: number,
	) {
		// Update form value immediately for responsive UI
		form.setValue(`test_answer_ids.${questionIndex}`, value);

		const answerId =
			answerIdsRef.current[q.id] ||
			actualAnswers?.find((a) => a.test_question_id === q.id)?.id;

		// Selections live in the answer_data JSON, NOT a top-level test_answer_ids
		// (the StudentAnswer DTO whitelist rejects unknown props → 400).
		//   - selectedOptions: read by the backend scorer (validateMultipleChoice)
		//   - selectedAnswers: read by the frontend (answersMap + evaluate-question)
		// `value` is the option key, which both comparisons use.
		const payload: any = {
			student_homework_id: params!.homeworkId!,
			test_question_id: q.id,
			answer_data: {
				selectedOptions: [value],
				selectedAnswers: [value],
			},
		};

		if (answerId) {
			payload.id = answerId;
		}

		postMutation
			.mutateAsync({
				data: payload,
			})
			.then((response: any) => {
				if (response?.id) {
					answerIdsRef.current[q.id] = response.id;
				}
				queryClient.invalidateQueries({
					queryKey: ['student-homework-result'],
				});
			})
			.catch((err) => {
				handleApiError(err);
			});
	}

	function handleFillInBlankAnswer(
		blankId: string,
		answer: string,
		q: StudentHomeworkTestQuestionDto,
	) {
		// Update local state first for immediate UI feedback and get the updated state
		setBlankAnswers((prev) => {
			const updated = {
				...prev,
				[q.id]: {
					...(prev[q.id] || {}),
					[blankId]: answer,
				},
			};

			// Check if there's already a pending mutation for this question
			const mutationKey = q.id;
			if (pendingMutationsRef.current.has(mutationKey)) {
				// Skip this submission, previous one is still pending
				return updated;
			}

			// Mark as pending
			pendingMutationsRef.current.add(mutationKey);

			// Submit to backend with updated state
			// Use cached answer ID if available, otherwise find from studentAnswers
			let answerId = answerIdsRef.current[q.id];

			if (!answerId) {
				// Fallback: Find the MOST RECENT answer for this question
				const questionAnswers = actualAnswers
					?.filter((a) => a.test_question_id === q.id)
					.sort(
						(a, b) =>
							new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
					);

				answerId = questionAnswers?.[0]?.id;
			}
			const blanks = (q as any).question_config?.blanks || [];
			const currentBlanks = updated[q.id] || {};

			// Build answer_data with all blanks, preserving previous answers
			const answerData = {
				blanks: blanks.map((blank: any) => ({
					id: blank.id,
					answer: currentBlanks[blank.id] || '',
				})),
			};

			// Build the payload - only include id if it exists
			const payload: any = {
				student_homework_id: params!.homeworkId!,
				test_question_id: q.id,
				answer_data: answerData,
			};

			if (answerId) {
				payload.id = answerId;
			}

			postMutation
				.mutateAsync({
					data: payload,
				})
				.then((response: any) => {
					// Remove from pending mutations
					pendingMutationsRef.current.delete(mutationKey);

					// Cache the answer ID for future updates
					if (response?.id) {
						answerIdsRef.current[q.id] = response.id;
					}
				})
				.catch((err) => {
					// Remove from pending mutations on error too
					pendingMutationsRef.current.delete(mutationKey);
					handleApiError(err);
				});

			return updated;
		});
	}

	// Each answer is already persisted on change; completing the quiz only needs
	// to flip has_submitted, which also triggers backend scoring
	// (validateAndScoreHomework). createStudentHomeworkAnswer never sets it.
	async function submitHomework() {
		try {
			await updateStudentHomework({
				data: { has_submitted: true },
				studentHomeworkId: params!.homeworkId!,
			});
			return true;
		} catch (err) {
			handleApiError(err);
			return false;
		}
	}

	async function handleComplete() {
		if (!(await submitHomework())) return;
		endTest();
		setHomeworkSubmitted(true);
		goBack();
	}

	return (
		<HomeworkCanvas isDisabled={isDisabled} fullHeight>
			<div className="relative flex flex-1 flex-col gap-6 overflow-y-auto p-5 sm:p-8 md:p-10">
				{/* ───────────────────────  Header — test identity + timer  ─────────────────────── */}
				<header className="animate-in fade-in slide-in-from-bottom-3 fill-mode-backwards duration-700">
					<button
						type="button"
						onClick={goBack}
						className="-ml-1 mb-4 inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 font-medium text-muted-foreground text-sm transition-colors hover:text-foreground"
					>
						<ArrowLeft className="h-4 w-4" />
						{t('Orqaga')}
					</button>
					<div className="flex flex-col gap-4 border-border/70 border-b pb-5 sm:flex-row sm:items-start sm:justify-between">
						<div className="min-w-0">
							<p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-primary">
								{t('Test')}
							</p>
							<h1
								style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.02em' }}
								className="mt-2 text-balance text-2xl font-medium leading-[1.05] text-foreground sm:text-[1.9rem]"
							>
								{homework?.test?.name}
							</h1>
							<div className="mt-2.5 flex flex-wrap items-center gap-2">
								<Badge
									variant="outline"
									className="gap-1.5 border-border bg-background font-medium text-muted-foreground"
								>
									<FileQuestion className="h-3.5 w-3.5" />
									{totalQuestions} {t('savol')}
								</Badge>
								{!!homework?.max_score && (
									<Badge
										variant="outline"
										className="gap-1.5 border-primary/25 bg-primary/[0.06] font-medium text-primary"
									>
										<Award className="h-3.5 w-3.5" />
										{homework.max_score} {t('ball')}
									</Badge>
								)}
							</div>
						</div>

						<div className="flex shrink-0 items-center gap-2 sm:gap-3">
							<div
								className={cn(
									'flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-semibold text-sm tabular-nums',
									timeStatus === 'danger'
										? 'border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400'
										: timeStatus === 'warning'
											? 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400'
											: 'border-primary/20 bg-primary/[0.06] text-primary',
								)}
							>
								<Clock
									className={cn('h-4 w-4', timeStatus === 'danger' && 'animate-pulse')}
								/>
								{isTestStarted
									? formatTimeRemaining()
									: `${testDurationInMinutes} ${t('min')}`}
							</div>
						</div>
					</div>

					{isTestStarted && (
						<div className="mt-5">
							<div className="mb-1.5 flex items-center justify-between text-xs sm:text-sm">
								<span className="font-semibold text-foreground">
									{Math.round(completionPercentage)}%
								</span>
								<span className="text-muted-foreground">
									{answeredCount}/{totalQuestions} {t('savolga javob berildi')}
								</span>
							</div>
							<Progress value={completionPercentage} className="h-2" />
						</div>
					)}
				</header>

				{/* Teacher's grade + written feedback, once graded. The per-question
				    correct/wrong review still renders below in the question cards. */}
				{hasStudentEarned && isGraded && (
					<TeacherFeedbackCard
						score={teacherScore}
						feedback={teacherFeedback}
						maxScore={homework?.max_score}
						organizationId={studentData?.active_org_id}
					/>
				)}

				{/* ───────────────────────  Body — navigator + questions  ─────────────────────── */}
				<div className="flex flex-1 flex-col gap-5 md:flex-row md:gap-6">
					<aside className="md:w-1/4">
						<div className="sticky top-4 rounded-2xl border border-border/70 bg-muted/20 p-4">
							<h3 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
								<FileQuestion className="h-3.5 w-3.5" />
								{t('Savollar Menyusi')}
							</h3>

							<div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
								{questions.map((q, idx) => {
									const isActive = activeCardIndex === idx;
									const done = isQuestionAnswered(q, idx);
									// null until revealed; then true/false correctness.
									const correct = correctnessByIndex?.[idx] ?? null;
									return (
										<Tooltip key={idx}>
											<TooltipTrigger asChild>
												<button
													type="button"
													onClick={() => goToQuestion(idx + 1)}
													disabled={!isTestStarted && !hasStudentEarned}
													className={cn(
														'relative flex h-9 w-9 items-center justify-center rounded-xl border text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-40',
														isActive
															? 'border-primary bg-primary text-primary-foreground ring-2 ring-primary/30 ring-offset-1'
															: correct === true
																? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
																: correct === false
																	? 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400'
																	: done
																		? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
																		: 'border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground',
													)}
												>
													{idx + 1}
													{!isActive && correct === true && (
														<CheckCircle2 className="-top-1.5 -right-1.5 absolute h-4 w-4 rounded-full bg-background text-emerald-500" />
													)}
													{!isActive && correct === false && (
														<XCircle className="-top-1.5 -right-1.5 absolute h-4 w-4 rounded-full bg-background text-red-500" />
													)}
													{!isActive && correct === null && done && (
														<CheckCircle2 className="-top-1.5 -right-1.5 absolute h-4 w-4 rounded-full bg-background text-emerald-500" />
													)}
												</button>
											</TooltipTrigger>
											<TooltipContent>
												{correct === true
													? t('{{num}}-savol (To‘g‘ri)', { num: idx + 1 })
													: correct === false
														? t('{{num}}-savol (Noto‘g‘ri)', { num: idx + 1 })
														: done
															? t('{{num}}-savol (Javob berilgan)', {
																	num: idx + 1,
																})
															: t('{{num}}-savol (Tugallanmagan)', {
																	num: idx + 1,
																})}
											</TooltipContent>
										</Tooltip>
									);
								})}
							</div>

							{hasStudentEarned && (
								<div className="mt-4 flex items-center justify-between rounded-xl border border-border/70 bg-background px-3 py-2.5">
									<span className="flex items-center gap-1.5 text-muted-foreground text-xs">
										<CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
										{t('To‘g‘ri javoblar')}
									</span>
									<span className="font-semibold text-foreground text-sm tabular-nums">
										{correctCount}/{totalQuestions}
									</span>
								</div>
							)}

							{!isTestStarted && !finishesAt && (
								<div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-amber-700 text-sm dark:text-amber-300">
									<AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
									<p className="leading-relaxed">
										{t(
											'Testni boshlash uchun tugmani bosing, shunda navigatsiya ishga tushadi',
										)}
									</p>
								</div>
							)}
						</div>
					</aside>

					<div className="flex flex-col gap-5 md:w-3/4">
						{!isTestStarted && !finishesAt ? (
							<div className="flex flex-1 flex-col items-center justify-center gap-5 rounded-2xl border border-border/70 bg-muted/20 px-6 py-12 text-center sm:py-16">
								<span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
									<PlayCircle className="h-8 w-8" strokeWidth={1.5} />
								</span>
								<div className="space-y-2">
									<h2
										style={{ fontFamily: DISPLAY_FONT }}
										className="text-xl font-medium text-foreground"
									>
										{t('Ready to begin?')}
									</h2>
									<p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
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
								</div>
								<Button
									onClick={handleStartTest}
									className="group mt-1 gap-2"
									size="default"
								>
									<PlayCircle className="h-4 w-4 transition-transform group-hover:scale-110" />
									{t('Testni boshlash')}
								</Button>
							</div>
						) : (
							<>
								{visibleQuestions.map((q, idx) => {
									const globalIndex = startIndex + idx;
									return (
										<div
											key={q.id}
											ref={(el) => (questionRefs.current[globalIndex] = el)}
											className={cn(
												'overflow-hidden rounded-2xl border bg-background transition-all duration-200',
												activeCardIndex === globalIndex
													? 'border-primary/60 shadow-[0_10px_34px_-14px_hsl(var(--primary)/0.4)]'
													: 'border-border/70',
											)}
										>
											<div className="flex items-center justify-between border-border/60 border-b bg-muted/20 px-4 py-2.5 sm:px-6">
												<span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
													{t('Savol')} {globalIndex + 1}
													<span className="text-muted-foreground/50">
														{' '}
														/ {totalQuestions}
													</span>
												</span>
												{!hasStudentEarned && isQuestionAnswered(q, globalIndex) && (
													<span className="flex items-center gap-1 font-medium text-[11px] text-emerald-600 dark:text-emerald-400">
														<CheckCircle2 className="h-3.5 w-3.5" />
														{t('Javob berilgan')}
													</span>
												)}
											</div>

											<div className="p-4 sm:p-6">
												{hasStudentEarned ? (
													// Show results after grading
													(() => {
														const result = evaluateQuestion(q, actualAnswers);
														if (q.question_type === 'FILL_IN_BLANK') {
															return (
																<FillInBlankResultDisplay
																	question={q}
																	studentBlankAnswers={result.studentBlankAnswers || []}
																	correctBlankAnswers={result.correctBlankAnswers || []}
																/>
															);
														} else {
															return (
																<MultipleChoiceResultDisplay
																	question={q}
																	studentAnswerIds={result.studentAnswerIds}
																	correctAnswerIds={result.correctAnswerIds}
																	isCorrect={result.isCorrect}
																/>
															);
														}
													})()
												) : // Show input interface before grading
												(q as any).question_type === 'FILL_IN_BLANK' ? (
													<FillInBlankQuestion
														question={q}
														initialAnswers={blankAnswers[q.id] || {}}
														onAnswerChange={(blankId, answer) =>
															handleFillInBlankAnswer(blankId, answer, q)
														}
													/>
												) : (
													<MultipleChoiceQuestion
														question={q}
														selectedAnswer={answersArray?.[globalIndex] || ''}
														onAnswerChange={(answerId) =>
															handleSelectAnswer(answerId, q, globalIndex)
														}
													/>
												)}
											</div>
										</div>
									);
								})}

								{totalPages > 1 && (
									<div className="mt-2 flex items-center justify-between rounded-2xl border border-border/70 bg-muted/20 p-2">
										<Button
											variant="ghost"
											onClick={goToPreviousPage}
											disabled={currentPage === 0}
											className="gap-1 sm:gap-2"
											size="sm"
										>
											<ArrowLeft className="h-4 w-4" />
											<span className="hidden sm:inline">{t('Oldingi')}</span>
										</Button>

										<span className="text-muted-foreground text-xs tabular-nums sm:text-sm">
											{currentPage + 1} / {totalPages}
										</span>

										<Button
											variant="ghost"
											onClick={goToNextPage}
											disabled={currentPage === totalPages - 1}
											className="gap-1 sm:gap-2"
											size="sm"
										>
											<span className="hidden sm:inline">{t('Keyingi')}</span>
											<ArrowRight className="h-4 w-4" />
										</Button>
									</div>
								)}
							</>
						)}
					</div>
				</div>
			</div>
			{(isTestStarted || !!finishesAt) && !hasStudentEarned && (
				<footer className="flex shrink-0 items-center justify-between gap-3 border-border/70 border-t bg-background/85 px-5 py-3.5 backdrop-blur sm:px-8 md:px-10">
					<div className="flex items-baseline gap-1.5 text-sm">
						<span className="font-semibold text-foreground tabular-nums">
							{answeredCount}/{totalQuestions}
						</span>
						<span className="text-muted-foreground">
							{t('savolga javob berildi')}
						</span>
					</div>
					<Button
						type="button"
						onClick={handleComplete}
						disabled={!isTestCompleted}
						className="group gap-2"
						size="default"
					>
						<CheckCircle2 className="h-4 w-4 transition-transform group-hover:scale-110" />
						{t('Testni tugatish')}
					</Button>
				</footer>
			)}
		</HomeworkCanvas>
	);
}
