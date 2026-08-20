import {
	handleApiError,
	useVocabularyReviewControllerGetNewCards,
	useVocabularyReviewControllerGetStudentDueCards,
	useVocabularyReviewControllerGetStudentStatistics,
	useVocabularyReviewControllerIntroduceCards,
	useVocabularyReviewControllerSubmitCardReview,
	type CardProgressWithCardResponseDto,
} from '@esm-front/shared';
import { Button, Card, CardContent, Skeleton } from '@esm-front/shared-ui';
import {
	Brain,
	CheckCircle,
	Keyboard,
	RotateCcw,
	Sparkles,
	Trophy,
	XCircle,
	Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { useStudentStore } from '../../../store/student-store';
import { ReviewModeCard } from '../../../components/vocabulary';
import type { IntervalPreviews } from '../../../components/vocabulary';
import type {
	VocabularyCardResponseDto,
	SubmitCardReviewResponseDto,
} from '@esm-front/shared';
import { LearningSession } from '../../../components/vocabulary/games';
import { transformCardForLearning } from '../../../components/vocabulary/types';
import { DISPLAY_FONT, InkRule, MONO_FONT, SectionLabel } from './vocab-ui';

type StudyMode = 'start' | 'learn' | 'review' | 'complete';
type Priority = 'overdue' | 'today' | 'new';

interface CardWithPriority extends CardProgressWithCardResponseDto {
	priority: Priority;
}

export function TrainTab() {
	const { t } = useTranslation();
	const { courseId } = useParams();
	const { studentData } = useStudentStore();
	const { width, height } = useWindowSize();

	// Study state
	const [studyMode, setStudyMode] = useState<StudyMode>('start');
	const [currentCardIndex, setCurrentCardIndex] = useState(0);
	const [reviewedCount, setReviewedCount] = useState(0);
	const [correctCount, setCorrectCount] = useState(0);
	const [comboCount, setComboCount] = useState(0);
	const [maxCombo, setMaxCombo] = useState(0);
	const [cardStartTime, setCardStartTime] = useState<number>(0);
	const [showConfetti, setShowConfetti] = useState(false);
	const [masteredCount, setMasteredCount] = useState(0);

	// Queries
	const {
		data: newCardsData,
		isLoading: loadingNewCards,
		refetch: refetchNewCards,
	} = useVocabularyReviewControllerGetNewCards(
		{ student_id: studentData?.student_id! },
		{ query: { enabled: !!studentData?.student_id } },
	);

	const {
		data: dueCardsData,
		isLoading: loadingDueCards,
		refetch: refetchDueCards,
	} = useVocabularyReviewControllerGetStudentDueCards(
		{ student_id: studentData?.student_id! },
		{ query: { enabled: !!studentData?.student_id } },
	);

	const { data: statisticsData, refetch: refetchStatistics } =
		useVocabularyReviewControllerGetStudentStatistics(
			{ student_id: studentData?.student_id! },
			{ query: { enabled: !!studentData?.student_id } },
		);

	// Mutations
	const introduceCardsMutation = useVocabularyReviewControllerIntroduceCards();
	const submitReviewMutation = useVocabularyReviewControllerSubmitCardReview();

	const newCards = newCardsData || [];
	const dueCards = dueCardsData || [];

	const courseNewCards = useMemo(() => {
		if (!courseId) return newCards;
		return newCards.filter(
			(cp) =>
				!(cp.card as any)?.course_id || (cp.card as any)?.course_id === courseId,
		);
	}, [newCards, courseId]);

	const courseDueCards = useMemo<CardWithPriority[]>(() => {
		const now = new Date();
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

		const cards = courseId
			? dueCards.filter(
					(cp) =>
						!(cp.card as any)?.course_id || (cp.card as any)?.course_id === courseId,
				)
			: dueCards;

		return cards
			.map((cp) => {
				const dueDate = (cp as any).lesson_due_date || cp.due_date;
				if (!dueDate) return { ...cp, priority: 'today' as Priority };

				const cardDue = new Date(dueDate);
				if (cardDue < today) {
					return { ...cp, priority: 'overdue' as Priority };
				}
				return { ...cp, priority: 'today' as Priority };
			})
			.sort((a, b) => {
				if (a.priority === 'overdue' && b.priority !== 'overdue') return -1;
				if (b.priority === 'overdue' && a.priority !== 'overdue') return 1;

				const aDue = new Date((a as any).lesson_due_date || a.due_date || 0);
				const bDue = new Date((b as any).lesson_due_date || b.due_date || 0);
				return aDue.getTime() - bDue.getTime();
			});
	}, [dueCards, courseId]);

	const overdueCount = useMemo(
		() => courseDueCards.filter((c) => c.priority === 'overdue').length,
		[courseDueCards],
	);

	const todayCount = useMemo(
		() => courseDueCards.filter((c) => c.priority === 'today').length,
		[courseDueCards],
	);

	const totalCards = useMemo(() => {
		if (studyMode === 'learn') return courseNewCards.length;
		if (studyMode === 'review') return courseDueCards.length;
		return 0;
	}, [studyMode, courseNewCards.length, courseDueCards.length]);

	const progress =
		totalCards > 0 ? ((currentCardIndex + 1) / totalCards) * 100 : 0;
	const accuracy =
		reviewedCount > 0 ? Math.round((correctCount / reviewedCount) * 100) : 0;

	const currentCard = useMemo<VocabularyCardResponseDto | null>(() => {
		if (studyMode === 'learn') {
			return courseNewCards[currentCardIndex]?.card || null;
		}
		if (studyMode === 'review') {
			return courseDueCards[currentCardIndex]?.card || null;
		}
		return null;
	}, [studyMode, currentCardIndex, courseNewCards, courseDueCards]);

	const currentCardProgress =
		useMemo<CardProgressWithCardResponseDto | null>(() => {
			if (studyMode === 'learn') {
				return courseNewCards[currentCardIndex] || null;
			}
			if (studyMode === 'review') {
				return courseDueCards[currentCardIndex] || null;
			}
			return null;
		}, [studyMode, currentCardIndex, courseNewCards, courseDueCards]);

	// Extract interval previews from current card progress (must be before early returns)
	const currentIntervalPreviews = useMemo<IntervalPreviews | undefined>(() => {
		if (!currentCardProgress?.interval_previews) return undefined;
		const previews = currentCardProgress.interval_previews;
		return {
			again_interval: previews.again_interval,
			hard_interval: previews.hard_interval,
			good_interval: previews.good_interval,
			easy_interval: previews.easy_interval,
			again_minutes: previews.again_minutes,
		};
	}, [currentCardProgress]);

	useEffect(() => {
		if (
			studyMode === 'learn' &&
			courseNewCards.length === 0 &&
			courseDueCards.length > 0
		) {
			setStudyMode('review');
			setCurrentCardIndex(0);
			setCardStartTime(Date.now());
		}
	}, [studyMode, courseNewCards.length, courseDueCards.length]);

	const handleStart = useCallback(() => {
		setReviewedCount(0);
		setCorrectCount(0);
		setComboCount(0);
		setMaxCombo(0);
		setMasteredCount(0);
		setCurrentCardIndex(0);
		setCardStartTime(Date.now());

		if (courseNewCards.length > 0) {
			setStudyMode('learn');
		} else if (courseDueCards.length > 0) {
			setStudyMode('review');
		} else {
			toast.info(t("Hozircha takrorlash uchun so'zlar yo'q"));
		}
	}, [courseNewCards.length, courseDueCards.length, t]);

	// Handle learning session phase completion (called for each phase)
	const handleLearningPhaseComplete = useCallback(
		async (
			cardProgressId: string,
			phase: 'COMPREHENSION' | 'RECOGNITION' | 'RECALL' | 'PRODUCTION',
			result: { isCorrect: boolean; responseTimeMs: number },
		) => {
			// For now, we don't have a dedicated API for phase tracking
			// The backend will mark cards as introduced when all phases complete
			console.log(`Phase ${phase} completed for card ${cardProgressId}:`, result);
		},
		[],
	);

	// Handle learning session completion (all cards completed all 4 phases)
	const handleLearningSessionComplete = useCallback(
		async (results: {
			totalCards: number;
			completedCards: number;
			phaseResults: {
				comprehension: { completed: number; total: number };
				recognition: { correct: number; total: number };
				recall: { correct: number; total: number };
				production: { completed: number; total: number };
			};
		}) => {
			try {
				// Mark all learned cards as introduced (transitions them to MEMORIZING state)
				const cardProgressIds = courseNewCards.map((cp) => cp.id);
				if (cardProgressIds.length > 0) {
					await introduceCardsMutation.mutateAsync({
						data: {
							student_id: studentData?.student_id!,
							card_progress_ids: cardProgressIds,
						},
					});
				}

				toast.success(
					t("{{count}} ta so'z o'rganildi!", { count: results.completedCards }),
				);

				// Refetch cards and move to review mode or complete
				await Promise.all([refetchNewCards(), refetchDueCards()]);

				if (courseDueCards.length > 0) {
					setStudyMode('review');
					setCurrentCardIndex(0);
					setCardStartTime(Date.now());
				} else {
					setStudyMode('complete');
				}
			} catch (error) {
				handleApiError(error, t("So'zlarni saqlashda xatolik"));
			}
		},
		[
			courseNewCards,
			courseDueCards.length,
			introduceCardsMutation,
			studentData,
			t,
			refetchNewCards,
			refetchDueCards,
		],
	);

	const handleReviewSubmit = useCallback(
		async (rating: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY') => {
			if (!currentCardProgress) return;

			const qualityMap = { AGAIN: 1, HARD: 3, GOOD: 4, EASY: 5 } as const;
			const timeSpent = Date.now() - cardStartTime;

			try {
				const result = await submitReviewMutation.mutateAsync({
					data: {
						card_progress_id: currentCardProgress.id,
						student_id: studentData?.student_id!,
						quality: qualityMap[rating],
						time_spent_ms: timeSpent,
					},
				});

				// Handle leech and mastery flags from response
				const response = result as SubmitCardReviewResponseDto;
				if (response?.became_mastered) {
					setMasteredCount((prev) => prev + 1);
					toast.success(t("So'z o'zlashtirildi! 🎉"), { autoClose: 2000 });
				} else if (response?.is_leech) {
					toast.warn(t("Bu so'z qiyin! Boshqa usul bilan o'rganib ko'ring"), {
						autoClose: 3000,
					});
				}

				setReviewedCount((prev) => prev + 1);
				const isCorrect = rating !== 'AGAIN';

				if (isCorrect) {
					setCorrectCount((prev) => prev + 1);
					setComboCount((prev) => {
						const newCombo = prev + 1;
						setMaxCombo((max) => Math.max(max, newCombo));
						return newCombo;
					});
				} else {
					setComboCount(0);
				}

				if (currentCardIndex < courseDueCards.length - 1) {
					setCurrentCardIndex(currentCardIndex + 1);
					setCardStartTime(Date.now());
				} else {
					const finalCorrect = correctCount + (isCorrect ? 1 : 0);
					const finalReviewed = reviewedCount + 1;
					if (finalCorrect === finalReviewed && finalReviewed >= 5) {
						setShowConfetti(true);
						setTimeout(() => setShowConfetti(false), 5000);
					}

					setStudyMode('complete');
					await Promise.all([
						refetchStatistics(),
						refetchNewCards(),
						refetchDueCards(),
					]);
				}
			} catch (error) {
				handleApiError(error, t('Javobni yuborishda xatolik'));
			}
		},
		[
			currentCardProgress,
			cardStartTime,
			currentCardIndex,
			courseDueCards.length,
			submitReviewMutation,
			studentData,
			t,
			correctCount,
			reviewedCount,
			refetchStatistics,
		],
	);

	if (loadingNewCards || loadingDueCards) {
		return (
			<Card className="mx-auto max-w-2xl overflow-hidden rounded-2xl border-border/70">
				<div className="space-y-3 px-5 pt-7 sm:px-8">
					<Skeleton className="h-6 w-24" />
					<Skeleton className="h-9 w-2/3" />
					<Skeleton className="h-4 w-1/2" />
				</div>
				<CardContent className="space-y-6 px-5 pb-8 pt-6 sm:px-8">
					<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
						{Array.from({ length: 4 }).map((_, i) => (
							<Skeleton key={i} className="h-16 rounded-xl" />
						))}
					</div>
					<Skeleton className="h-28 w-full rounded-xl" />
					<Skeleton className="h-12 w-full rounded-lg" />
				</CardContent>
			</Card>
		);
	}

	if (studyMode === 'start') {
		const availableNewCards = courseNewCards.length;
		const availableDueCards = courseDueCards.length;
		const totalAvailable = availableNewCards + availableDueCards;

		// Nothing due NOW but the student already has words in the SRS rotation
		// (just learned → first review scheduled ~24h out, or all reviewed for
		// today). That's "caught up", NOT "you have no words".
		const wordsInRotation =
			(statisticsData?.review_cards ?? 0) +
			(statisticsData?.learning_cards ?? 0) +
			(statisticsData?.mastered_cards ?? 0);
		const isCaughtUp = totalAvailable === 0 && wordsInRotation > 0;

		const startStats = statisticsData
			? [
					{
						label: t('Jami'),
						value: statisticsData.total_cards,
						dot: 'bg-slate-300 dark:bg-slate-600',
					},
					{
						label: t("O'zlashtirilgan"),
						value: statisticsData.mastered_cards,
						dot: 'bg-emerald-400',
					},
					{
						label: t("O'rganilmoqda"),
						value: statisticsData.learning_cards,
						dot: 'bg-violet-400',
					},
					{
						label: t('Bugun'),
						value: statisticsData.due_today,
						dot: 'bg-amber-400',
					},
				]
			: [];

		return (
			<Card className="vocab-reveal mx-auto max-w-2xl overflow-hidden rounded-2xl border-border/70">
				<div className="relative px-5 pt-6 sm:px-8 sm:pt-8">
					<span
						aria-hidden
						className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
					/>
					<SectionLabel marker={<Brain className="h-3.5 w-3.5" />}>
						{t('Takrorlash')}
					</SectionLabel>
					<h2
						style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.025em' }}
						className="mt-3 text-2xl font-semibold leading-tight text-foreground sm:text-3xl"
					>
						{t('Uzoq muddatli xotira mashqi')}
					</h2>
					<p className="mt-2 max-w-prose text-sm text-muted-foreground">
						{t("O'rgangan so'zlaringizni takrorlang va xotirangizni mustahkamlang")}
					</p>
					<InkRule className="mt-5" />
				</div>

				<CardContent className="space-y-6 px-5 pb-6 pt-5 sm:px-8 sm:pb-8">
					{startStats.length > 0 && (
						<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
							{startStats.map((s) => (
								<div
									key={s.label}
									className="rounded-xl border border-border/60 bg-card px-3.5 py-3"
								>
									<div className="flex items-center gap-1.5">
										<span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
										<span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
											{s.label}
										</span>
									</div>
									<div
										style={{ fontFamily: MONO_FONT }}
										className="mt-1.5 text-2xl font-semibold text-foreground"
									>
										{s.value ?? 0}
									</div>
								</div>
							))}
						</div>
					)}

					<div className="rounded-xl border border-border/60 bg-muted/30 p-4 sm:p-5">
						<h3
							style={{ fontFamily: DISPLAY_FONT }}
							className="text-sm font-semibold text-foreground"
						>
							{t('Qanday ishlaydi?')}
						</h3>
						<ol className="mt-3 space-y-2.5">
							{[
								t("Yangi so'zlarni avval o'rganasiz (Learn Mode)"),
								t("Keyin so'zlarni takrorlaysiz (Review Mode)"),
								t('Qanchalik yaxshi eslasangiz, shunday baho bering'),
							].map((step, i) => (
								<li
									key={step}
									className="flex items-start gap-3 text-sm text-muted-foreground"
								>
									<span
										style={{ fontFamily: MONO_FONT }}
										className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary/[0.08] text-[11px] font-semibold text-primary ring-1 ring-inset ring-primary/15"
									>
										{i + 1}
									</span>
									<span>{step}</span>
								</li>
							))}
						</ol>
					</div>

					{totalAvailable > 0 ? (
						<>
							<div className="flex flex-wrap items-center justify-center gap-2">
								{availableNewCards > 0 && (
									<span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700 dark:border-violet-900/50 dark:bg-violet-950/30 dark:text-violet-300">
										<Sparkles className="h-3.5 w-3.5" />
										{availableNewCards} {t("ta yangi so'z")}
									</span>
								)}
								{overdueCount > 0 && (
									<span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
										<XCircle className="h-3.5 w-3.5" />
										{overdueCount} {t('ta kech qolgan')}
									</span>
								)}
								{todayCount > 0 && (
									<span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
										<CheckCircle className="h-3.5 w-3.5" />
										{todayCount} {t('ta bugungi')}
									</span>
								)}
								<span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground">
									~{Math.ceil(totalAvailable * 0.5)} {t('daqiqa')}
								</span>
							</div>

							<Button
								size="lg"
								onClick={handleStart}
								className="h-12 w-full text-base"
							>
								{t('Mashqni boshlash')}
							</Button>

							<div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
								<Keyboard className="h-3 w-3" />
								<span>{t("Tezkor tugmalar: Space (javobni ko'rish), 1-4 (baho)")}</span>
							</div>
						</>
					) : isCaughtUp ? (
						<div className="py-6 text-center">
							<div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 ring-1 ring-inset ring-emerald-500/20">
								<CheckCircle className="h-7 w-7" />
							</div>
							<p
								style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.02em' }}
								className="mt-3 text-lg font-semibold text-foreground"
							>
								{t('Hammasi yangilangan!')}
							</p>
							<p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
								{t(
									"Hozircha takrorlash uchun so'z yo'q. O'rgangan so'zlaringiz vaqti kelganda takrorlash uchun qaytadi — keyinroq kiring.",
								)}
							</p>
							{(statisticsData?.review_cards ?? 0) > 0 && (
								<p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
									<span
										style={{ fontFamily: MONO_FONT }}
										className="font-semibold text-foreground"
									>
										{statisticsData?.review_cards}
									</span>
									{t("ta so'z takrorlash navbatida")}
								</p>
							)}
						</div>
					) : (
						<div className="py-6 text-center">
							<p className="text-muted-foreground">
								{t("Hozircha takrorlash uchun so'zlar yo'q")}
							</p>
							<p className="mt-1 text-sm text-muted-foreground">
								{t("Yangi so'zlar qo'shing va o'sishda davom eting")}
							</p>
						</div>
					)}
				</CardContent>
			</Card>
		);
	}

	if (studyMode === 'complete') {
		const isPerfect = reviewedCount > 0 && correctCount === reviewedCount;

		return (
			<>
				{showConfetti && (
					<Confetti
						width={width}
						height={height}
						recycle={false}
						numberOfPieces={500}
					/>
				)}
				<Card className="vocab-reveal mx-auto max-w-2xl overflow-hidden rounded-2xl border-border/70">
					<div className="relative px-5 pt-8 text-center sm:px-8">
						<span
							aria-hidden
							className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
						/>
						<div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 ring-1 ring-inset ring-emerald-500/20">
							<CheckCircle className="h-8 w-8" />
						</div>
						<h2
							style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.025em' }}
							className="mt-4 text-2xl font-semibold text-foreground sm:text-3xl"
						>
							{t('Mashq tugadi!')}
						</h2>
						<p className="mt-2 text-sm text-muted-foreground">
							{t("Bugun uchun barcha so'zlarni ko'rib chiqdingiz")}
						</p>
						<InkRule className="mt-5" />
					</div>
					<CardContent className="space-y-5 px-5 pb-8 pt-5 sm:px-8">
						{reviewedCount > 0 && (
							<>
								<div className="grid grid-cols-2 gap-3">
									<div className="rounded-xl border border-border/60 bg-card p-4 text-center">
										<div
											style={{ fontFamily: MONO_FONT }}
											className="text-3xl font-semibold text-foreground"
										>
											{reviewedCount}
										</div>
										<div className="mt-1 text-xs text-muted-foreground">
											{t("Ko'rilgan so'zlar")}
										</div>
									</div>
									<div className="rounded-xl border border-border/60 bg-card p-4 text-center">
										<div
											style={{ fontFamily: MONO_FONT }}
											className="text-3xl font-semibold text-primary"
										>
											{accuracy}%
										</div>
										<div className="mt-1 text-xs text-muted-foreground">
											{t('Aniqlik')}
										</div>
									</div>
								</div>

								{(masteredCount > 0 || maxCombo >= 3 || isPerfect) && (
									<div className="space-y-2.5">
										{masteredCount > 0 && (
											<div className="flex items-center gap-3 rounded-xl border border-emerald-200/70 bg-emerald-50/60 px-4 py-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
												<Trophy className="h-5 w-5 shrink-0 text-emerald-500" />
												<span className="text-sm font-medium text-foreground">
													{t("O'zlashtirilgan so'zlar")}
												</span>
												<span
													style={{ fontFamily: MONO_FONT }}
													className="ml-auto text-xl font-semibold text-emerald-600 dark:text-emerald-400"
												>
													{masteredCount}
												</span>
											</div>
										)}
										{maxCombo >= 3 && (
											<div className="flex items-center gap-3 rounded-xl border border-orange-200/70 bg-orange-50/60 px-4 py-3 dark:border-orange-900/40 dark:bg-orange-950/20">
												<Zap className="h-5 w-5 shrink-0 text-orange-500" />
												<span className="text-sm font-medium text-foreground">
													{t('Eng uzun ketma-ketlik')}
												</span>
												<span
													style={{ fontFamily: MONO_FONT }}
													className="ml-auto text-xl font-semibold text-orange-600 dark:text-orange-400"
												>
													{maxCombo}
												</span>
											</div>
										)}
										{isPerfect && (
											<div className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/[0.05] px-4 py-3">
												<Sparkles className="h-5 w-5 shrink-0 text-primary" />
												<div>
													<div className="text-sm font-medium text-foreground">
														{t('Mukammal natija!')}
													</div>
													<div className="text-xs text-muted-foreground">
														{t('100% aniqlik bilan tugatdingiz!')}
													</div>
												</div>
											</div>
										)}
									</div>
								)}
							</>
						)}

						<Button size="lg" onClick={handleStart} className="h-12 w-full">
							<RotateCcw className="mr-2 h-5 w-5" />
							{t('Qaytadan mashq qilish')}
						</Button>
					</CardContent>
				</Card>
			</>
		);
	}

	if (studyMode === 'learn') {
		// Transform cards for LearningSession component (4-phase learning)
		const learningCards = courseNewCards.map((cp) => {
			return {
				id: cp.id,
				card_id: cp.card_id,
				card: cp.card ? transformCardForLearning(cp.card) : undefined,
				word_state: (cp.word_state || 'NEW') as
					| 'NEW'
					| 'LEARNING'
					| 'MEMORIZING'
					| 'MASTERED',
				learning_phase: cp.learning_phase as
					| 'COMPREHENSION'
					| 'RECOGNITION'
					| 'RECALL'
					| 'PRODUCTION'
					| undefined,
			};
		});

		return (
			<LearningSession
				cards={learningCards}
				studentId={studentData?.student_id!}
				onPhaseComplete={handleLearningPhaseComplete}
				onSessionComplete={handleLearningSessionComplete}
			/>
		);
	}

	// Review mode needs currentCard
	if (!currentCard) {
		return (
			<Card>
				<CardContent className="flex items-center justify-center py-12">
					<div className="text-center">
						<p className="text-muted-foreground">{t("So'z topilmadi")}</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<div className="flex min-h-[80vh] flex-col items-center">
			{/* Editorial progress chrome */}
			<div className="mb-3 flex flex-col items-center gap-2.5">
				<div className="flex flex-wrap items-center justify-center gap-2">
					<span
						style={{ fontFamily: MONO_FONT }}
						className="inline-flex items-baseline gap-1 rounded-full bg-muted px-3.5 py-1.5 text-xs font-semibold tracking-wide text-muted-foreground"
					>
						<span className="text-foreground">{currentCardIndex + 1}</span>
						<span className="text-muted-foreground/50">/</span>
						<span>{totalCards}</span>
					</span>

					{reviewedCount > 0 && (
						<span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
							{accuracy}%
						</span>
					)}

					{comboCount >= 3 && (
						<span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600 dark:bg-orange-950/30 dark:text-orange-400">
							<Zap className="h-3 w-3" />
							{comboCount}x
						</span>
					)}

					{currentCardProgress &&
						'priority' in currentCardProgress &&
						(currentCardProgress as CardWithPriority).priority === 'overdue' && (
							<span className="inline-flex items-center rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-500 dark:bg-red-950/30 dark:text-red-400">
								{t('Kech qolgan')}
							</span>
						)}
				</div>

				<div className="h-1 w-52 overflow-hidden rounded-full bg-muted">
					<div
						className="h-full rounded-full bg-primary transition-all duration-300"
						style={{ width: `${progress}%` }}
					/>
				</div>
			</div>

			{/* Review card */}
			<ReviewModeCard
				card={currentCard}
				onReview={handleReviewSubmit}
				isSubmitting={submitReviewMutation.isPending}
				intervalPreviews={currentIntervalPreviews}
			/>
		</div>
	);
}
