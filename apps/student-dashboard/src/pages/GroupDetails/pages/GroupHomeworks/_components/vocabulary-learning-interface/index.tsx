import {
	handleApiError,
	useStudentHomeworkControllerUpdateStudentHomework,
	useLearningPhaseControllerGetHomeworkVocabularyCards,
	useLearningPhaseControllerBatchCompleteComprehension,
	useLearningPhaseControllerSubmitRecognitionAttempt,
	useLearningPhaseControllerSubmitRecallAttempt,
	useLearningPhaseControllerSubmitProductionAttempt,
	useVocabularyReviewControllerIntroduceCards,
	type HomeworkVocabularyCardProgressDto,
} from '@esm-front/shared';
import {
	Badge,
	Button,
	cn,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { useQueryClient } from '@tanstack/react-query';
import {
	Award,
	BookA,
	CheckCircle2,
	Loader2,
	Play,
	RotateCcw,
} from 'lucide-react';
import { useCallback, useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { LearningSession } from '../../../../../../components/vocabulary/games';
import {
	MiniAudioPlayer as AudioPlayer,
	CardImage,
} from '../../../../../../components/vocabulary';
import { transformCardForLearning } from '../../../../../../components/vocabulary/types';
import { useStudentStore } from '../../../../../../store/student-store';
import { useStudentHomeworkStore } from '../../store/student-homework-store';
import { HomeworkBackButton, HomeworkFeedback } from '../homework-chrome';
import { DISPLAY_FONT, Eyebrow, HomeworkCanvas } from '../homework-canvas';
import { StudyComplete } from './study-complete';

interface Props {
	readonly isDisabled: boolean;
}

type ViewMode = 'table' | 'learning' | 'complete';

// Helper to get state badge styling
function getStateBadge(
	state: string,
	phase: string | undefined,
	t: (key: string) => string,
) {
	const getPhaseLabel = (p?: string) => {
		switch (p) {
			case 'COMPREHENSION':
				return t('Tushunish');
			case 'RECOGNITION':
				return t("So'zlar bilan tanishish");
			case 'RECALL':
				return t('Eslab qolish');
			case 'PRODUCTION':
				return t('Talaffuz');
			default:
				return t("O'rganilmoqda");
		}
	};

	switch (state) {
		case 'NEW':
			return {
				bg: 'bg-muted',
				text: 'text-muted-foreground',
				label: t('Yangi'),
			};
		case 'LEARNING':
			return {
				bg: 'bg-amber-500/10',
				text: 'text-amber-600 dark:text-amber-400',
				label: getPhaseLabel(phase),
			};
		case 'MEMORIZING':
			return {
				bg: 'bg-primary/10',
				text: 'text-primary',
				label: t('Takrorlanmoqda'),
			};
		case 'MASTERED':
			return {
				bg: 'bg-emerald-500/10',
				text: 'text-emerald-600 dark:text-emerald-400',
				label: t("O'zlashtirildi"),
			};
		default:
			return {
				bg: 'bg-muted',
				text: 'text-muted-foreground',
				label: state,
			};
	}
}

export function VocabularyLearningInterface({ isDisabled }: Props) {
	const { t } = useTranslation();
	const { studentData } = useStudentStore();
	const { homework } = useStudentHomeworkStore();
	const params = useParams<{ homeworkId: string }>();
	const queryClient = useQueryClient();
	const [viewMode, setViewMode] = useState<ViewMode>('table');
	const [completedCardsCount, setCompletedCardsCount] = useState(0);
	// Practice mode = replay the learning game over the homework words with ZERO
	// backend writes. The REAL learn (mutates → MEMORIZING → has_submitted) runs
	// once; every replay after is practice. Re-running the real session once cards
	// are MEMORIZING would 500 (invalid_word_state), so replay MUST be practice.
	const [practiceMode, setPracticeMode] = useState(false);

	// Use the new homework vocabulary cards endpoint
	const {
		data: homeworkCardsData,
		isLoading: loadingCards,
		refetch: refetchCards,
	} = useLearningPhaseControllerGetHomeworkVocabularyCards(
		{
			student_id: studentData?.student_id!,
			homework_id: homework?.id!,
		},
		{
			query: {
				enabled: !!studentData?.student_id && !!homework?.id,
			},
		},
	);

	// Marks the homework submitted on completion. Vocab homework has no "answer"
	// row — completion IS finishing the learning session — so we flip
	// has_submitted directly (like the text/file/test types), NOT
	// createStudentHomeworkAnswer (which never sets has_submitted).
	const submitHomeworkMutation =
		useStudentHomeworkControllerUpdateStudentHomework();

	// Learning phase mutations
	const introduceCardsMutation = useVocabularyReviewControllerIntroduceCards();
	const batchCompleteComprehensionMutation =
		useLearningPhaseControllerBatchCompleteComprehension();
	const submitRecognitionMutation =
		useLearningPhaseControllerSubmitRecognitionAttempt();
	const submitRecallMutation = useLearningPhaseControllerSubmitRecallAttempt();
	const submitProductionMutation =
		useLearningPhaseControllerSubmitProductionAttempt();

	const allCards = homeworkCardsData || [];

	// Ref to store stable cards data for finding expected answers
	// This prevents the callback from changing when queries refetch
	const cardsMapRef = useRef<Map<string, { source_text: string }>>(new Map());

	// Update the ref whenever allCards changes (but ref itself is stable)
	useMemo(() => {
		cardsMapRef.current = new Map(
			allCards.map((c) => [c.id, { source_text: c.source_text || '' }]),
		);
	}, [allCards]);

	// Calculate statistics
	const stats = useMemo(() => {
		const newCards = allCards.filter((c) => c.word_state === 'NEW');
		const learningCards = allCards.filter((c) => c.word_state === 'LEARNING');
		const memorizingCards = allCards.filter((c) => c.word_state === 'MEMORIZING');
		const masteredCards = allCards.filter((c) => c.word_state === 'MASTERED');

		return {
			total: allCards.length,
			new: newCards.length,
			learning: learningCards.length,
			memorizing: memorizingCards.length,
			mastered: masteredCards.length,
			// Cards that need learning (NEW or in LEARNING state)
			needsLearning: newCards.length + learningCards.length,
		};
	}, [allCards]);

	// Get cards that need to be learned (NEW or LEARNING)
	const cardsToLearn = useMemo(() => {
		return allCards.filter(
			(c) => c.word_state === 'NEW' || c.word_state === 'LEARNING',
		);
	}, [allCards]);

	// DataTable column definitions
	const columns = useMemo<
		ExtendedColumnDef<HomeworkVocabularyCardProgressDto, string>[]
	>(
		() => [
			{
				cellId: 'order',
				accessorKey: 'id',
				header: '#',
				width: 40,
				cell: ({ row }) => (
					<span className="text-muted-foreground text-sm">{row.index + 1}</span>
				),
			},
			{
				cellId: 'image',
				accessorKey: 'card_id',
				header: '',
				cell: ({ row }) => {
					const imageFileId = row.original.card?.source_lexeme?.concept?.image_id;
					const imageFile = row.original.card?.source_lexeme?.concept?.image;
					if (!imageFileId && !imageFile) return null;
					return (
						<CardImage
							imageFileId={imageFileId}
							file={imageFile}
							alt={row.original.source_text}
							className="w-10 h-10 rounded-lg object-cover"
						/>
					);
				},
			},
			{
				cellId: 'word',
				accessorKey: 'source_text',
				header: t("So'z"),
				cell: ({ row }) => (
					<div>
						<div className="font-medium">{row.original.source_text}</div>
						{row.original.pronunciation && (
							<div className="text-xs text-muted-foreground">
								{row.original.pronunciation}
							</div>
						)}
					</div>
				),
			},
			{
				cellId: 'translation',
				accessorKey: 'target_text',
				header: t('Tarjima'),

				cell: ({ row }) => (
					<span className="text-muted-foreground">{row.original.target_text}</span>
				),
			},
			{
				cellId: 'audio',
				accessorKey: 'audio_file_id',
				header: '',

				cell: ({ row }) => {
					const audioFileId = row.original.audio_file_id;
					const audioFile = row.original.card?.source_lexeme?.audio_file;
					if (!audioFileId && !audioFile) return null;
					return (
						<AudioPlayer
							audioFileId={audioFileId}
							file={audioFile}
							autoPlay={false}
						/>
					);
				},
			},
			{
				cellId: 'state',
				accessorKey: 'word_state',
				header: t('Holat'),

				cell: ({ row }) => {
					const badge = getStateBadge(
						row.original.word_state,
						row.original.learning_phase,
						t,
					);
					return (
						<span
							className={cn(
								'inline-block rounded-md px-2 py-1 text-center text-xs font-medium',
								badge.bg,
								badge.text,
							)}
						>
							{badge.label}
						</span>
					);
				},
			},
			{
				cellId: 'type',
				accessorKey: 'word_type',
				header: t('Turi'),

				cell: ({ row }) =>
					row.original.word_type ? (
						<span className="text-xs text-muted-foreground uppercase">
							{row.original.word_type}
						</span>
					) : null,
			},
		],
		[t],
	);

	// Handle batch completion of comprehension phase - transitions all cards at once
	const handleBatchCompleteComprehension = useCallback(
		(cardProgressIds: string[]) => {
			const studentId = studentData?.student_id;
			if (!studentId || cardProgressIds.length === 0) return;

			// Fire-and-forget: batch complete all cards in one API call
			batchCompleteComprehensionMutation.mutate({
				data: {
					student_id: studentId,
					card_progress_ids: cardProgressIds,
				},
			});
		},
		[studentData, batchCompleteComprehensionMutation],
	);

	// Handle learning session phase completion - calls backend APIs to update card progress
	// Uses fire-and-forget pattern: doesn't await API responses so UI advances immediately
	// Note: COMPREHENSION is handled separately via handleBatchCompleteComprehension
	const handleLearningPhaseComplete = useCallback(
		(
			cardProgressId: string,
			phase: 'COMPREHENSION' | 'RECOGNITION' | 'RECALL' | 'PRODUCTION',
			result: { isCorrect: boolean; responseTimeMs: number },
		) => {
			const studentId = studentData?.student_id;
			if (!studentId) return;

			// COMPREHENSION is handled in batch via handleBatchCompleteComprehension
			if (phase === 'COMPREHENSION') return;

			// Find the card to get source_text for expected_answer
			// Use ref to avoid dependency on allCards array which causes callback instability
			const cardData = cardsMapRef.current.get(cardProgressId);
			const expectedAnswer = cardData?.source_text || '';

			// Fire-and-forget: send API request but don't wait for response
			// This allows the UI to advance immediately without latency
			switch (phase) {
				case 'RECOGNITION':
					submitRecognitionMutation.mutate({
						data: {
							student_id: studentId,
							card_progress_id: cardProgressId,
							game_type: 'WORD_TRANSLATION_MATCHING',
							is_correct: result.isCorrect,
							response_time_ms: result.responseTimeMs,
							expected_answer: expectedAnswer,
						},
					});
					break;
				case 'RECALL':
					submitRecallMutation.mutate({
						data: {
							student_id: studentId,
							card_progress_id: cardProgressId,
							game_type: 'UNORDERED_LETTERS',
							user_input: expectedAnswer, // User got it correct
							is_correct: result.isCorrect,
							response_time_ms: result.responseTimeMs,
							expected_answer: expectedAnswer,
							hints_used: 0,
						},
					});
					break;
				case 'PRODUCTION':
					// Production phase - this triggers transition to MEMORIZING on the backend
					submitProductionMutation.mutate({
						data: {
							student_id: studentId,
							card_progress_id: cardProgressId,
							game_type: 'SPEAK_WORD',
							is_correct: result.isCorrect,
							response_time_ms: result.responseTimeMs,
							expected_answer: expectedAnswer,
						},
					});
					break;
			}
		},
		[
			studentData,
			submitRecognitionMutation,
			submitRecallMutation,
			submitProductionMutation,
		],
	);

	// Handle learning session completion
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
				// Cards are already transitioned to MEMORIZING by the backend
				// when submitProductionAttempt is called for each card

				// Mark the homework submitted so the teacher sees it done and the
				// result/lock view unlocks — same has_submitted flip the other
				// homework types do. Best-effort: never block leaving the page.
				try {
					await submitHomeworkMutation.mutateAsync({
						data: { has_submitted: true },
						studentHomeworkId: params?.homeworkId as string,
					});

					queryClient.invalidateQueries({
						queryKey: ['student-homework-result'],
					});

					toast.success(t('Uyga vazifa bajarildi!'));
				} catch (error) {
					console.error('Failed to submit homework:', error);
				}

				// How many words the student went through (robust headline; the
				// per-phase "completed" count can be 0 if a phase didn't fully tick).
				setCompletedCardsCount(results.totalCards || results.completedCards);
				setViewMode('complete');
				await refetchCards();
			} catch (error) {
				handleApiError(error, t("So'zlarni saqlashda xatolik"));
			}
		},
		[params, submitHomeworkMutation, queryClient, t, refetchCards],
	);

	const [isIntroducing, setIsIntroducing] = useState(false);

	const handleStartLearning = useCallback(async () => {
		if (cardsToLearn.length === 0) return;

		try {
			// Get NEW cards that need to be introduced (transition to LEARNING state)
			const newCardIds = cardsToLearn
				.filter((c) => c.word_state === 'NEW')
				.map((c) => c.id);

			// If there are NEW cards, introduce them first
			if (newCardIds.length > 0 && studentData?.student_id) {
				setIsIntroducing(true);
				await introduceCardsMutation.mutateAsync({
					data: {
						student_id: studentData.student_id,
						card_progress_ids: newCardIds,
					},
				});
				// Refetch cards to get updated states
				await refetchCards();
				setIsIntroducing(false);
			}

			setViewMode('learning');
		} catch (error) {
			setIsIntroducing(false);
			handleApiError(error, t("So'zlarni tayyorlashda xatolik"));
		}
	}, [cardsToLearn, studentData, introduceCardsMutation, refetchCards, t]);

	const handleBackToTable = useCallback(() => {
		setViewMode('table');
		refetchCards();
	}, [refetchCards]);

	const handleRestart = useCallback(() => {
		setPracticeMode(false);
		setViewMode('table');
		setCompletedCardsCount(0);
		refetchCards();
	}, [refetchCards]);

	// Replay the game over the homework words — NO backend writes (no submit, no
	// phase advance, speak phase skipped). Lets the student practice as much as
	// they want without re-mutating already-learned cards.
	const handlePracticeAgain = useCallback(() => {
		setPracticeMode(true);
		setViewMode('learning');
	}, []);

	const handlePracticeComplete = useCallback(
		(results?: { totalCards: number; completedCards: number }) => {
			// Pure practice: nothing persisted. Record how many words were
			// practiced (for the completion screen) and land back there so the
			// student can replay again or leave.
			setCompletedCardsCount(results?.totalCards ?? allCards.length);
			setViewMode('complete');
		},
		[allCards.length],
	);

	// Loading state
	if (loadingCards) {
		return (
			<HomeworkCanvas>
				<div className="flex min-h-[50vh] flex-col items-center justify-center gap-5 p-8 text-center sm:p-12">
					<span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
						<Loader2 className="h-8 w-8 animate-spin" strokeWidth={1.5} />
					</span>
					<div className="space-y-1.5">
						<h2
							style={{ fontFamily: DISPLAY_FONT }}
							className="text-xl font-medium text-foreground"
						>
							{t("So'zlar yuklanmoqda")}
						</h2>
						<p className="text-sm text-muted-foreground">
							{t('Iltimos, biroz kuting...')}
						</p>
					</div>
				</div>
			</HomeworkCanvas>
		);
	}

	// Study Complete View — "Qaytadan o'rganish" replays the game in PRACTICE
	// mode (zero-mutation), so the student can keep practicing the same words
	// without re-submitting or re-mutating already-learned cards.
	if (viewMode === 'complete') {
		return (
			<StudyComplete
				studiedCount={completedCardsCount}
				isPractice={practiceMode}
				onRestart={handlePracticeAgain}
			/>
		);
	}

	// No cards available at all
	if (allCards.length === 0) {
		return (
			<HomeworkCanvas>
				<div className="flex flex-col gap-6 p-5 sm:p-8 md:p-10">
					<HomeworkBackButton />
					<div className="flex min-h-[40vh] flex-col items-center justify-center gap-5 text-center">
						<span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
							<BookA className="h-8 w-8" strokeWidth={1.5} />
						</span>
						<div className="space-y-1.5">
							<h2
								style={{ fontFamily: DISPLAY_FONT }}
								className="text-xl font-medium text-foreground"
							>
								{t("So'zlar mavjud emas")}
							</h2>
							<p className="mx-auto max-w-xs text-sm text-muted-foreground">
								{t("Bu uyga vazifada so'zlar yo'q")}
							</p>
						</div>
					</div>
				</div>
			</HomeworkCanvas>
		);
	}

	// Learning Session View
	if (viewMode === 'learning') {
		// REAL learn walks the not-yet-learned cards and advances their backend
		// phase. PRACTICE replays ALL homework words from COMPREHENSION with no
		// writes (learning_phase stripped, callbacks no-op'd, speak phase skipped).
		const sourceCards = practiceMode ? allCards : cardsToLearn;
		const learningCards = sourceCards.map((cp) => {
			return {
				id: cp.id,
				card_id: cp.card_id,
				card: cp.card ? transformCardForLearning(cp.card) : undefined,
				word_state: practiceMode
					? ('NEW' as const)
					: ((cp.word_state || 'NEW') as
							| 'NEW'
							| 'LEARNING'
							| 'MEMORIZING'
							| 'MASTERED'),
				learning_phase: practiceMode
					? undefined
					: (cp.learning_phase as
							| 'COMPREHENSION'
							| 'RECOGNITION'
							| 'RECALL'
							| 'PRODUCTION'
							| undefined),
			};
		});

		return (
			<div className="mx-2 sm:mx-auto max-w-4xl">
				<LearningSession
					cards={learningCards}
					studentId={studentData?.student_id!}
					homeworkId={homework?.id}
					skipPronunciation={practiceMode}
					onPhaseComplete={
						practiceMode
							? () => {
									/* practice = no backend write */
								}
							: handleLearningPhaseComplete
					}
					onBatchCompleteComprehension={
						practiceMode ? undefined : handleBatchCompleteComprehension
					}
					onSessionComplete={
						practiceMode ? handlePracticeComplete : handleLearningSessionComplete
					}
				/>
			</div>
		);
	}

	// Table View (default)
	return (
		<HomeworkCanvas>
			<div className="relative flex flex-col gap-6 p-5 sm:p-8 md:p-10">
				<HomeworkBackButton />
				<HomeworkFeedback />
				{/* ───────────────────────  Zone 01 — The word set  ─────────────────────── */}
				<section className="animate-in fade-in slide-in-from-bottom-3 fill-mode-backwards duration-700">
					<Eyebrow step="01" label={t("Lug'at")} />

					<div className="mt-4 flex flex-wrap items-start justify-between gap-3">
						<div className="max-w-xl">
							<h1
								style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.02em' }}
								className="text-balance text-2xl font-medium leading-[1.05] text-foreground sm:text-[1.9rem]"
							>
								{t("So'z boyligini o'rganing")}
							</h1>
							<p className="mt-2 text-sm leading-relaxed text-muted-foreground">
								{t(
									"Quyidagi so'zlarni bosqichma-bosqich o'rganing — progressingiz saqlanib boradi.",
								)}
							</p>
						</div>

						<div className="flex shrink-0 flex-wrap items-center gap-2">
							{stats.needsLearning === 0 && stats.total > 0 && (
								<Badge className="gap-1.5 border-emerald-500/20 bg-emerald-500/10 font-medium text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400">
									<CheckCircle2 className="h-3.5 w-3.5" />
									{t("O'rganildi")}
								</Badge>
							)}
							<Badge
								variant="outline"
								className="gap-1.5 border-primary/25 bg-primary/[0.06] font-medium text-primary"
							>
								<BookA className="h-3.5 w-3.5" />
								{stats.total} {t("so'z")}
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

					{/* Progress tiles — semantic palette matching the in-table state chips. */}
					<div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
						<StatTile value={stats.new} label={t('Yangi')} tone="neutral" />
						<StatTile
							value={stats.learning}
							label={t("O'rganilmoqda")}
							tone="amber"
						/>
						<StatTile
							value={stats.memorizing}
							label={t('Takrorlanmoqda')}
							tone="primary"
						/>
						<StatTile
							value={stats.mastered}
							label={t("O'zlashtirildi")}
							tone="emerald"
						/>
					</div>
				</section>

				{/* Call to action — start (mirrors the quiz "Ready to begin?" card) or,
				    once everything is learned, a zero-mutation practice replay. */}
				{stats.needsLearning > 0 ? (
					<section className="animate-in fade-in slide-in-from-bottom-3 fill-mode-backwards duration-700 [animation-delay:120ms]">
						<div className="flex flex-col items-center gap-5 rounded-2xl border border-border/70 bg-muted/20 px-6 py-10 text-center sm:py-12">
							<span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
								{isIntroducing ? (
									<Loader2 className="h-8 w-8 animate-spin" strokeWidth={1.5} />
								) : (
									<Play className="h-8 w-8" strokeWidth={1.5} />
								)}
							</span>
							<div className="space-y-2">
								<h2
									style={{ fontFamily: DISPLAY_FONT }}
									className="text-xl font-medium text-foreground"
								>
									{t("O'rganishni boshlash")}
								</h2>
								<p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
									{t(
										"{{count}} ta so'z o'rganishga tayyor. Boshlash uchun tugmani bosing.",
										{ count: stats.needsLearning },
									)}
								</p>
							</div>
							<Button
								onClick={handleStartLearning}
								disabled={isDisabled || isIntroducing}
								className="group mt-1 gap-2"
								size="default"
							>
								{isIntroducing ? (
									<Loader2 className="h-4 w-4 animate-spin" />
								) : (
									<Play className="h-4 w-4 transition-transform group-hover:scale-110" />
								)}
								{isIntroducing ? t('Tayyorlanmoqda...') : t('Boshlash')}
							</Button>
						</div>
					</section>
				) : (
					stats.total > 0 && (
						<section className="animate-in fade-in slide-in-from-bottom-3 fill-mode-backwards duration-700 [animation-delay:120ms]">
							<div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-5 sm:flex-row sm:p-6">
								<div className="flex items-center gap-3 text-center sm:text-left">
									<span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 ring-1 ring-inset ring-emerald-500/20">
										<CheckCircle2 className="h-6 w-6" />
									</span>
									<div>
										<h3
											style={{ fontFamily: DISPLAY_FONT }}
											className="text-base font-medium text-foreground sm:text-lg"
										>
											{t("Barcha so'zlar o'rganildi!")}
										</h3>
										<p className="text-sm text-muted-foreground">
											{t('Xohlagancha takrorlang — progressingiz saqlanib qoladi')}
										</p>
									</div>
								</div>
								<Button
									size="lg"
									className="w-full gap-2 sm:w-auto"
									onClick={handlePracticeAgain}
								>
									<RotateCcw className="h-5 w-5" />
									{t('Yana o‘rganish')}
								</Button>
							</div>
						</section>
					)
				)}

				{/* ───────────────────────  Zone 02 — The words  ─────────────────────── */}
				<section className="animate-in fade-in slide-in-from-bottom-3 fill-mode-backwards duration-700 [animation-delay:200ms]">
					<Eyebrow step="02" label={t("So'zlar ro'yxati")} />
					<div className="mt-4">
						<DataTable
							columns={columns}
							data={allCards}
							isLoading={loadingCards}
							empty={{
								title: t("So'zlar mavjud emas"),
								subtitle: t("Bu uyga vazifada so'zlar yo'q"),
								icon: (
									<span className="my-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
										<BookA className="h-6 w-6" />
									</span>
								),
							}}
						/>
					</div>
				</section>
			</div>
		</HomeworkCanvas>
	);
}

/** Refined progress tile — matches the editorial canvas (no gradient borders). */
function StatTile({
	value,
	label,
	tone,
}: {
	readonly value: number;
	readonly label: string;
	readonly tone: 'neutral' | 'amber' | 'primary' | 'emerald';
}) {
	const toneClass = {
		neutral: 'text-muted-foreground',
		amber: 'text-amber-600 dark:text-amber-400',
		primary: 'text-primary',
		emerald: 'text-emerald-600 dark:text-emerald-400',
	}[tone];

	return (
		<div className="rounded-xl border border-border/70 bg-background p-3 text-center sm:p-4">
			<div className={cn('text-2xl font-medium tabular-nums', toneClass)}>
				{value}
			</div>
			<div className="mt-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
				{label}
			</div>
		</div>
	);
}
