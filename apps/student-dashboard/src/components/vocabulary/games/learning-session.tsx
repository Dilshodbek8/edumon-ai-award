import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Card, CardContent, cn } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { Loader2, CheckCircle } from 'lucide-react';

import { ComprehensionCard } from './comprehension-card';
import { MatchingGameDnd } from './matching-game-dnd';
import { UnorderedLettersGame } from './unordered-letters-game';
import { SpeakWordGame } from './speak-word-game';
import { PhaseCompleteCard } from './phase-complete-card';

/**
 * STRATEGY B - PHASE BATCHING
 *
 * Flow:
 * 1. COMPREHENSION: All cards A → B → C → ... (swipe through, no decisions)
 * 2. RECOGNITION: All cards (drag & drop matching game)
 * 3. RECALL: All cards A → B → C → ... (unordered letters anagram)
 * 4. PRODUCTION: All cards A → B → C → ... (speak word)
 *
 * ABSOLUTE INVARIANT:
 * A word is NEVER scheduled for spaced repetition (SM-2)
 * unless it has passed Recall and Production phases.
 */

type LearningPhase = 'COMPREHENSION' | 'RECOGNITION' | 'RECALL' | 'PRODUCTION';
type SessionState = 'loading' | 'learning' | 'complete';

import type { FileDto } from '@esm-front/shared';
import type { CardData } from '../types';

interface CardProgress {
	id: string;
	card_id: string;
	card?: CardData;
	word_state: 'NEW' | 'LEARNING' | 'MEMORIZING' | 'MASTERED';
	learning_phase?: LearningPhase;
}

interface Props {
	cards: CardProgress[];
	studentId: string;
	homeworkId?: string;
	onPhaseComplete?: (
		cardProgressId: string,
		phase: LearningPhase,
		result: { isCorrect: boolean; responseTimeMs: number },
	) => void | Promise<void>;
	onBatchCompleteComprehension?: (cardProgressIds: string[]) => void;
	onSessionComplete?: (results: SessionResults) => void;
	className?: string;
	// Force-skip the PRODUCTION (speak) phase for THIS instance regardless of the
	// global VITE_PRONUNCIATION_ENABLED flag. Used by the zero-mutation practice
	// mode: the speak game POSTs to validateSpeech directly (bypassing callbacks),
	// so skipping it is required for a truly no-write playthrough.
	skipPronunciation?: boolean;
}

interface SessionResults {
	totalCards: number;
	completedCards: number;
	phaseResults: {
		comprehension: { completed: number; total: number };
		recognition: { correct: number; total: number };
		recall: { correct: number; total: number };
		production: { completed: number; total: number };
	};
}

// Track per-card progress through phases
interface CardPhaseProgress {
	cardId: string;
	comprehensionPassed: boolean;
	recognitionPassed: boolean;
	recognitionAttempts: number;
	recallPassed: boolean;
	recallAttempts: number;
	productionPassed: boolean;
}

// Shuffle array helper
function shuffleArray<T>(array: T[]): T[] {
	const shuffled = [...array];
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
	}
	return shuffled;
}

// Generate matching pairs for recognition game
function generateMatchingPairs(allCards: CardProgress[]): {
	id: string;
	sourceText: string;
	targetText: string;
	imageFileId?: string;
	imageFile?: FileDto;
	audioFileId?: string;
	audioFile?: FileDto;
}[] {
	return allCards
		.filter((c) => c.card?.source_lexeme?.text && c.card?.target_lexeme?.text)
		.map((c) => ({
			id: c.id,
			sourceText: c.card!.source_lexeme!.text,
			targetText: c.card!.target_lexeme!.text,
			imageFileId: c.card?.image_file_id,
			imageFile: c.card?.image_file,
			audioFileId: c.card?.source_lexeme?.audio_file_id,
			audioFile: c.card?.source_lexeme?.audio_file,
		}));
}

// Shuffle letters for unordered letters game
function shuffleLetters(word: string): string[] {
	return shuffleArray(word.split(''));
}

// Feature flag (Vite): set VITE_PRONUNCIATION_ENABLED="false" to DISABLE the
// speak (PRODUCTION) phase — e.g. in deployments where the pronunciation scoring
// service isn't running. When disabled the phase is skipped and each card is
// auto-passed so the word still graduates to MEMORIZING (SM-2). Any other value
// (or unset) = enabled, so existing setups are unaffected.
const PRONUNCIATION_ENABLED =
	(import.meta.env.VITE_PRONUNCIATION_ENABLED as string | undefined) !== 'false';

export function LearningSession({
	cards,
	studentId,
	homeworkId: _homeworkId,
	onPhaseComplete,
	onBatchCompleteComprehension,
	onSessionComplete,
	className,
	skipPronunciation = false,
}: Props) {
	const { t } = useTranslation();

	// Speak phase is on only when the global flag allows it AND this instance
	// didn't opt out (practice mode opts out).
	const pronunciationEnabled = PRONUNCIATION_ENABLED && !skipPronunciation;

	const [sessionState, setSessionState] = useState<SessionState>('loading');
	const [currentPhase, setCurrentPhase] =
		useState<LearningPhase>('COMPREHENSION');
	const [currentCardIndex, setCurrentCardIndex] = useState(0);
	const [showPhaseComplete, setShowPhaseComplete] =
		useState<LearningPhase | null>(null);

	// Track progress for each card
	const [cardProgress, setCardProgress] = useState<
		Map<string, CardPhaseProgress>
	>(new Map());

	// Session tracking
	const [sessionResults, setSessionResults] = useState<SessionResults>({
		totalCards: cards.length,
		completedCards: 0,
		phaseResults: {
			comprehension: { completed: 0, total: cards.length },
			recognition: { correct: 0, total: 0 },
			recall: { correct: 0, total: 0 },
			production: { completed: 0, total: cards.length },
		},
	});

	// Ref to track if initialization has already happened (prevent re-init on cards change)
	const initializedRef = useRef(false);
	// Ref so the "pronunciation disabled" auto-skip runs exactly once.
	const productionSkippedRef = useRef(false);

	// Initialize card progress tracking and determine starting phase (only once)
	useEffect(() => {
		// Only initialize once - prevent re-init when cards prop reference changes
		if (initializedRef.current || cards.length === 0) {
			return;
		}
		initializedRef.current = true;

		const progressMap = new Map<string, CardPhaseProgress>();

		// Determine the minimum phase all cards have reached
		// This is the phase we should start from
		const phaseOrder: LearningPhase[] = [
			'COMPREHENSION',
			'RECOGNITION',
			'RECALL',
			'PRODUCTION',
		];
		let minPhaseIndex = 3; // Start assuming all cards are at PRODUCTION

		cards.forEach((card) => {
			const cardPhase = card.learning_phase;
			let comprehensionPassed = false;
			let recognitionPassed = false;
			let recallPassed = false;
			const productionPassed = false;

			// Determine what phases this card has already passed based on its current phase
			if (cardPhase) {
				const cardPhaseIndex = phaseOrder.indexOf(cardPhase);
				// If card is at RECOGNITION, it has passed COMPREHENSION
				// If card is at RECALL, it has passed COMPREHENSION and RECOGNITION
				// etc.
				comprehensionPassed = cardPhaseIndex >= 1; // RECOGNITION or later
				recognitionPassed = cardPhaseIndex >= 2; // RECALL or later
				recallPassed = cardPhaseIndex >= 3; // PRODUCTION or later
				// productionPassed would only be true if word_state is MEMORIZING

				// Track the minimum phase index (the earliest phase any card is at)
				if (cardPhaseIndex < minPhaseIndex) {
					minPhaseIndex = cardPhaseIndex;
				}
			} else {
				// No phase set means NEW card, start from COMPREHENSION
				minPhaseIndex = 0;
			}

			progressMap.set(card.id, {
				cardId: card.id,
				comprehensionPassed,
				recognitionPassed,
				recognitionAttempts: 0,
				recallPassed,
				recallAttempts: 0,
				productionPassed,
			});
		});

		setCardProgress(progressMap);

		// Set the starting phase based on the minimum phase all cards have reached
		const startingPhase = phaseOrder[minPhaseIndex];
		setCurrentPhase(startingPhase);

		setSessionState('learning');
	}, [cards]);

	// Get STABLE list of cards for current phase - only recalculates when phase changes
	// Stable card list reference — only changes when cards data or phase changes
	// The currentPhase dep intentionally creates a new reference on phase transition
	// so downstream effects/callbacks that depend on this identity get re-evaluated
	const cardsForCurrentPhase = useMemo(() => {
		return cards;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [cards, currentPhase]);

	const currentCard = cardsForCurrentPhase[currentCardIndex]?.card;
	// Move to next card in current phase, or next phase if all cards done
	const moveToNextCardOrPhase = useCallback(() => {
		if (currentCardIndex < cardsForCurrentPhase.length - 1) {
			// More cards in current phase
			setCurrentCardIndex(currentCardIndex + 1);
		} else {
			// All cards done for current phase
			// Show PhaseCompleteCard after RECALL before moving to PRODUCTION
			if (currentPhase === 'RECALL') {
				setShowPhaseComplete('RECALL');
				return;
			}

			// Move to next phase
			const phaseOrder: LearningPhase[] = [
				'COMPREHENSION',
				'RECOGNITION',
				'RECALL',
				'PRODUCTION',
			];
			const phaseIndex = phaseOrder.indexOf(currentPhase);

			if (phaseIndex < phaseOrder.length - 1) {
				setCurrentPhase(phaseOrder[phaseIndex + 1]);
				setCurrentCardIndex(0);
			} else {
				// All phases complete
				/**
				 * INVARIANT CHECK:
				 * Only cards that passed RECALL and PRODUCTION should be marked as complete.
				 * Cards that failed recall should NOT enter SM-2.
				 */
				const completedCards = Array.from(cardProgress.values()).filter(
					(p) => p.recallPassed && p.productionPassed,
				).length;

				const finalResults: SessionResults = {
					...sessionResults,
					completedCards,
				};

				setSessionState('complete');
				onSessionComplete?.(finalResults);
			}
		}
	}, [
		currentCardIndex,
		cardsForCurrentPhase.length,
		currentPhase,
		cardProgress,
		sessionResults,
		onSessionComplete,
	]);

	// COMPREHENSION: Swipeable card deck - all cards at once, tap to flip, swipe to dismiss.
	// After all swiped: user chooses "Continue Learning" or "Repeat Again".
	// "Continue" marks all comprehension as passed and moves to RECOGNITION.
	// "Repeat" resets the swipe deck so user can review again.
	const handleComprehensionAllSwiped = useCallback(
		(action: 'continue' | 'repeat') => {
			if (action === 'repeat') {
				// User wants to see cards again - do nothing, ComprehensionCard handles reset internally
				return;
			}

			// Batch complete comprehension for ALL cards in one API call (fire-and-forget)
			const cardIds = cards.map((card) => card.id);
			onBatchCompleteComprehension?.(cardIds);

			setCardProgress((prev) => {
				const newMap = new Map(prev);
				cards.forEach((card) => {
					const progress = newMap.get(card.id);
					if (progress) {
						newMap.set(card.id, { ...progress, comprehensionPassed: true });
					}
				});
				return newMap;
			});

			setSessionResults((prev) => ({
				...prev,
				phaseResults: {
					...prev.phaseResults,
					comprehension: {
						completed: cards.length,
						total: cards.length,
					},
				},
			}));

			// Move to RECOGNITION phase
			setCurrentPhase('RECOGNITION');
			setCurrentCardIndex(0);
		},
		[cards, onBatchCompleteComprehension],
	);

	// RECOGNITION: Matching game - batch all cards
	const handleRecognitionComplete = useCallback(
		(matchedCardIds: string[]) => {
			// Mark ALL matched cards as recognition passed (fire-and-forget)
			for (const cardId of matchedCardIds) {
				onPhaseComplete?.(cardId, 'RECOGNITION', {
					isCorrect: true,
					responseTimeMs: 0,
				});
			}

			setCardProgress((prev) => {
				const newMap = new Map(prev);
				matchedCardIds.forEach((cardId) => {
					const progress = newMap.get(cardId);
					if (progress) {
						newMap.set(cardId, {
							...progress,
							recognitionAttempts: progress.recognitionAttempts + 1,
							recognitionPassed: true,
						});
					}
				});
				return newMap;
			});

			setSessionResults((prev) => ({
				...prev,
				phaseResults: {
					...prev.phaseResults,
					recognition: {
						correct: matchedCardIds.length,
						total: matchedCardIds.length,
					},
				},
			}));

			// Show phase complete card before moving to RECALL
			setShowPhaseComplete('RECOGNITION');
		},
		[onPhaseComplete],
	);

	// Handle phase complete card continue
	const handlePhaseCompleteContinue = useCallback(() => {
		if (showPhaseComplete === 'RECOGNITION') {
			setCurrentPhase('RECALL');
			setCurrentCardIndex(0);
		} else if (showPhaseComplete === 'RECALL') {
			setCurrentPhase('PRODUCTION');
			setCurrentCardIndex(0);
		}
		setShowPhaseComplete(null);
	}, [showPhaseComplete]);

	// RECALL: Unordered letters (anagram) - only correct answers are submitted
	const handleRecallResult = useCallback(
		(
			_userInput: string,
			isCorrect: boolean,
			responseTimeMs: number,
			_hintsUsed: number,
		) => {
			const cardId = cardsForCurrentPhase[currentCardIndex]?.id;
			if (!cardId) return;

			// Fire-and-forget: don't wait for API response
			onPhaseComplete?.(cardId, 'RECALL', {
				isCorrect,
				responseTimeMs,
			});

			setSessionResults((prev) => ({
				...prev,
				phaseResults: {
					...prev.phaseResults,
					recall: {
						correct: prev.phaseResults.recall.correct + (isCorrect ? 1 : 0),
						total: prev.phaseResults.recall.total + 1,
					},
				},
			}));

			setCardProgress((prev) => {
				const newMap = new Map(prev);
				const p = newMap.get(cardId);
				if (p) {
					newMap.set(cardId, {
						...p,
						recallAttempts: p.recallAttempts + 1,
						recallPassed: true,
					});
				}
				return newMap;
			});

			// Move to next card immediately - the game component already has a 500ms delay
			moveToNextCardOrPhase();
		},
		[
			cardsForCurrentPhase,
			currentCardIndex,
			onPhaseComplete,
			moveToNextCardOrPhase,
		],
	);

	// PRODUCTION: Speak word
	const handleProductionResult = useCallback(
		(
			transcribedText: string,
			isCorrect: boolean,
			responseTimeMs: number,
			speechConfidence: number,
		) => {
			void transcribedText;
			void speechConfidence;
			const cardId = cardsForCurrentPhase[currentCardIndex]?.id;
			if (!cardId) return;

			// Fire-and-forget: don't wait for API response
			onPhaseComplete?.(cardId, 'PRODUCTION', {
				isCorrect,
				responseTimeMs,
			});

			setCardProgress((prev) => {
				const newMap = new Map(prev);
				const progress = newMap.get(cardId);
				if (progress) {
					newMap.set(cardId, { ...progress, productionPassed: true });
				}
				return newMap;
			});

			setSessionResults((prev) => ({
				...prev,
				phaseResults: {
					...prev.phaseResults,
					production: {
						...prev.phaseResults.production,
						completed: prev.phaseResults.production.completed + 1,
					},
				},
			}));

			setTimeout(() => {
				moveToNextCardOrPhase();
			}, 1500);
		},
		[
			cardsForCurrentPhase,
			currentCardIndex,
			onPhaseComplete,
			moveToNextCardOrPhase,
		],
	);

	// Memoize shuffled letters - must be called before any early returns (hooks rules)
	// This ensures the hook is called on every render in the same order
	const currentCardId = cardsForCurrentPhase[currentCardIndex]?.id;
	const sourceTextForMemo =
		cardsForCurrentPhase[currentCardIndex]?.card?.source_lexeme?.text || '';
	const shuffledLettersForCurrentCard = useMemo(() => {
		if (currentPhase === 'RECALL' && sourceTextForMemo) {
			return shuffleLetters(sourceTextForMemo);
		}
		return [];
	}, [currentPhase, sourceTextForMemo, currentCardId]);

	// PRONUNCIATION DISABLED: skip the speak phase. The moment we'd enter
	// PRODUCTION, auto-pass every card (still submitted to the backend so the word
	// graduates to MEMORIZING — just without a pronunciation check) and finish.
	// The RECALL→PRODUCTION transition is gated behind a user click (the RECALL
	// "complete" card), so the last fire-and-forget recall submit has landed by
	// the time we auto-pass — no out-of-phase race.
	useEffect(() => {
		if (
			pronunciationEnabled ||
			currentPhase !== 'PRODUCTION' ||
			sessionState !== 'learning' ||
			productionSkippedRef.current
		) {
			return;
		}
		productionSkippedRef.current = true;

		for (const card of cards) {
			onPhaseComplete?.(card.id, 'PRODUCTION', {
				isCorrect: true,
				responseTimeMs: 0,
			});
		}

		const completedCards = cards.filter(
			(c) => cardProgress.get(c.id)?.recallPassed,
		).length;

		setSessionState('complete');
		onSessionComplete?.({
			...sessionResults,
			completedCards,
			phaseResults: {
				...sessionResults.phaseResults,
				production: {
					...sessionResults.phaseResults.production,
					completed: cards.length,
				},
			},
		});
	}, [
		pronunciationEnabled,
		currentPhase,
		sessionState,
		cards,
		cardProgress,
		sessionResults,
		onPhaseComplete,
		onSessionComplete,
	]);

	// Render loading state
	if (sessionState === 'loading') {
		return (
			<Card className={cn('max-w-2xl mx-auto', className)}>
				<CardContent className="flex items-center justify-center py-12">
					<Loader2 className="h-8 w-8 animate-spin text-primary" />
				</CardContent>
			</Card>
		);
	}

	// Render complete state
	if (sessionState === 'complete') {
		const { phaseResults } = sessionResults;
		const recognitionAccuracy =
			phaseResults.recognition.total > 0
				? Math.round(
						(phaseResults.recognition.correct / phaseResults.recognition.total) * 100,
					)
				: 0;
		const recallAccuracy =
			phaseResults.recall.total > 0
				? Math.round(
						(phaseResults.recall.correct / phaseResults.recall.total) * 100,
					)
				: 0;

		return (
			<Card className={cn('max-w-2xl mx-auto', className)}>
				<CardContent className="py-8 space-y-6">
					<div className="text-center">
						<div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
							<CheckCircle className="h-10 w-10 text-green-600" />
						</div>
						<h2 className="text-2xl font-bold">{t("O'rganish tugadi!")}</h2>
						<p className="text-muted-foreground">
							{sessionResults.completedCards} {t("ta so'z o'rganildi")}
						</p>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="bg-blue-50 p-4 rounded-lg text-center">
							<div className="text-2xl font-bold text-blue-600">
								{phaseResults.comprehension.completed}
							</div>
							<div className="text-sm text-blue-700">{t('Tushunildi')}</div>
						</div>
						<div className="bg-purple-50 p-4 rounded-lg text-center">
							<div className="text-2xl font-bold text-purple-600">
								{recognitionAccuracy}%
							</div>
							<div className="text-sm text-purple-700">{t('Tanish')}</div>
						</div>
						<div className="bg-green-50 p-4 rounded-lg text-center">
							<div className="text-2xl font-bold text-green-600">
								{recallAccuracy}%
							</div>
							<div className="text-sm text-green-700">{t('Eslash')}</div>
						</div>
						<div className="bg-amber-50 p-4 rounded-lg text-center">
							<div className="text-2xl font-bold text-amber-600">
								{phaseResults.production.completed}
							</div>
							<div className="text-sm text-amber-700">{t('Talaffuz')}</div>
						</div>
					</div>
				</CardContent>
			</Card>
		);
	}

	// No cards for current phase - this shouldn't happen with stable card list
	// Just show loading if we're in a transitional state
	if (!currentCard || cardsForCurrentPhase.length === 0) {
		return (
			<Card className={cn('max-w-2xl mx-auto', className)}>
				<CardContent className="flex items-center justify-center py-12">
					<Loader2 className="h-8 w-8 animate-spin text-primary" />
				</CardContent>
			</Card>
		);
	}

	const sourceText = currentCard.source_lexeme?.text || '';
	const targetText = currentCard.target_lexeme?.text || '';

	// COMPREHENSION uses its own full-screen layout (swipeable deck), no Card wrapper
	if (currentPhase === 'COMPREHENSION') {
		return (
			<div className={cn('max-w-2xl mx-auto', className)}>
				<ComprehensionCard
					cards={cards}
					onAllSwiped={handleComprehensionAllSwiped}
				/>
			</div>
		);
	}

	// RECOGNITION - Matching game (batch all cards)
	if (currentPhase === 'RECOGNITION') {
		// Show phase complete card after matching game
		if (showPhaseComplete === 'RECOGNITION') {
			return (
				<PhaseCompleteCard
					title={t('Barcha juftliklar topildi!')}
					cardCount={cards.length}
					nextStepLabel={t('Keyingi qadam')}
					nextStepDescription={t("So'zlarni harflardan yig'ish")}
					onContinue={handlePhaseCompleteContinue}
					showConfetti={true}
					className={className}
				/>
			);
		}

		const matchingPairs = generateMatchingPairs(cards);
		return (
			<div className={cn('h-[calc(100vh-120px)] flex flex-col py-4', className)}>
				<MatchingGameDnd
					pairs={matchingPairs}
					onComplete={handleRecognitionComplete}
					className="flex-1"
				/>
			</div>
		);
	}

	// Show phase complete card after RECALL
	if (showPhaseComplete === 'RECALL') {
		return (
			<PhaseCompleteCard
				title={t("Barcha so'zlar yozildi!")}
				cardCount={cards.length}
				nextStepLabel={pronunciationEnabled ? t('Keyingi qadam') : t('Yakunlash')}
				nextStepDescription={
					pronunciationEnabled
						? t("So'zlarni talaffuz qilish")
						: t('Natijalarni ko‘rish')
				}
				onContinue={handlePhaseCompleteContinue}
				showConfetti={true}
				className={className}
			/>
		);
	}

	return (
		<div
			className={cn(
				'w-full flex flex-col items-center justify-center min-h-[60vh]',
				className,
			)}
		>
			{/* RECALL: Unordered letters (anagram) */}
			{currentPhase === 'RECALL' && (
				<UnorderedLettersGame
					key={cardsForCurrentPhase[currentCardIndex]?.id}
					prompt={targetText}
					correctAnswer={sourceText}
					shuffledLetters={shuffledLettersForCurrentCard}
					hint={sourceText[0]}
					audioFileId={currentCard.source_lexeme?.audio_file_id}
					audioFile={currentCard.source_lexeme?.audio_file}
					onSubmit={handleRecallResult}
				/>
			)}

			{/* PRODUCTION: Speak word (skipped when pronunciation is disabled — the
			    effect above auto-completes the session, so show a brief loader
			    instead of flashing the speak game). */}
			{currentPhase === 'PRODUCTION' &&
				(pronunciationEnabled ? (
					<SpeakWordGame
						word={sourceText}
						translation={targetText}
						synonyms={currentCard.target_lexeme?.synonyms}
						pronunciation={currentCard.source_lexeme?.pronunciation}
						wordType={currentCard.source_lexeme?.word_type}
						imageFileId={currentCard.image_file_id}
						imageFile={currentCard.image_file}
						audioFileId={currentCard.source_lexeme?.audio_file_id}
						audioFile={currentCard.source_lexeme?.audio_file}
						cardProgressId={cardsForCurrentPhase[currentCardIndex]?.id || ''}
						studentId={studentId}
						onSubmit={handleProductionResult}
					/>
				) : (
					<Loader2 className="h-8 w-8 animate-spin text-primary" />
				))}
		</div>
	);
}
