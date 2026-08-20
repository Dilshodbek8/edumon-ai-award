import { useVocabularyReviewControllerGetGroupCards } from '@esm-front/shared';
import { Button } from '@esm-front/shared-ui';
import { CheckCircle, Dumbbell, Loader2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LearningSession } from '../../../components/vocabulary/games';
import { transformCardForLearning } from '../../../components/vocabulary/types';
import { DISPLAY_FONT } from './vocab-ui';

// Practice runs over a whole lesson/deck at once. Groups are small; one big page
// avoids paginating mid-game. (The browse view still paginates by PAGE_SIZE.)
const PRACTICE_TAKE = 200;

interface Props {
	open: boolean;
	onClose: () => void;
	groupBy: 'by_theme' | 'by_deck';
	themeId?: string | null;
	deckId?: string | null;
	name: string;
	studentId: string;
	courseId: string;
}

/**
 * Full-screen, ZERO-MUTATION practice over one lesson/deck. Reuses the exact
 * homework LearningSession game (comprehension → recognition → recall) but:
 *  - every callback is a no-op (no submit or introduceCards → no backend writes),
 *  - skipPronunciation drops the speak phase (it POSTs validateSpeech directly),
 *  - learning_phase is stripped so every card replays from COMPREHENSION.
 * Playing here never advances the student's real learning/SRS state.
 */
export function GroupPracticeOverlay({
	open,
	onClose,
	groupBy,
	themeId,
	deckId,
	name,
	studentId,
	courseId,
}: Props) {
	const { t } = useTranslation();
	const [done, setDone] = useState(false);
	// Bump to force a fresh LearningSession mount on "play again".
	const [attempt, setAttempt] = useState(0);

	const { data, isLoading } = useVocabularyReviewControllerGetGroupCards(
		{
			student_id: studentId,
			course_id: courseId,
			group_by: groupBy,
			...(groupBy === 'by_theme' && themeId ? { theme_id: themeId } : {}),
			...(groupBy === 'by_deck' && deckId ? { deck_id: deckId } : {}),
			page: '0',
			take: String(PRACTICE_TAKE),
		},
		{ query: { enabled: open } },
	);

	const practiceCards = useMemo(
		() =>
			(data?.data || [])
				.filter((cp) => cp.card)
				.map((cp) => ({
					id: cp.id,
					card_id: cp.card_id,
					card: cp.card ? transformCardForLearning(cp.card) : undefined,
					// Practice always starts fresh from COMPREHENSION, decoupled from
					// the card's real backend phase.
					word_state: 'NEW' as const,
					learning_phase: undefined,
				})),
		[data],
	);

	// Lock background scroll while the full-screen overlay is open.
	useEffect(() => {
		if (!open) return;
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = prev;
		};
	}, [open]);

	// PRACTICE_TAKE caps the fetch; surface it if a group is bigger so practice
	// isn't silently run over a subset.
	const totalInGroup = data?.meta?.total ?? practiceCards.length;
	const truncated = totalInGroup > practiceCards.length;

	if (!open) return null;

	const restart = () => {
		setDone(false);
		setAttempt((a) => a + 1);
	};

	return (
		<div className="fixed inset-0 z-50 flex flex-col bg-background">
			{/* Header */}
			<header className="relative flex items-center justify-between gap-3 border-b border-border/70 px-4 py-3.5 sm:px-6">
				<span
					aria-hidden
					className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
				/>
				<div className="flex min-w-0 items-center gap-3">
					<span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/[0.08] text-primary ring-1 ring-inset ring-primary/15">
						<Dumbbell className="h-4 w-4" />
					</span>
					<div className="min-w-0">
						<p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
							{t('Mashq qilish')}
						</p>
						<h2
							style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.01em' }}
							className="truncate text-base font-semibold sm:text-lg"
						>
							{name}
						</h2>
					</div>
				</div>
				<Button
					variant="ghost"
					size="icon"
					onClick={onClose}
					aria-label={t('Yopish')}
				>
					<X className="h-5 w-5" />
				</Button>
			</header>

			{/* Body */}
			<div className="flex-1 overflow-y-auto p-4 sm:p-6">
				{isLoading ? (
					<div className="flex h-full items-center justify-center">
						<Loader2 className="h-8 w-8 animate-spin text-primary" />
					</div>
				) : practiceCards.length === 0 ? (
					<div className="flex h-full items-center justify-center">
						<p className="text-muted-foreground">{t("Bu guruhda so'zlar yo'q")}</p>
					</div>
				) : done ? (
					<div className="vocab-reveal flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
						<div className="flex size-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 ring-1 ring-inset ring-emerald-500/20">
							<CheckCircle className="h-8 w-8" />
						</div>
						<h3
							style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.02em' }}
							className="text-2xl font-semibold"
						>
							{t('Mashq tugadi!')}
						</h3>
						<p className="max-w-sm text-sm text-muted-foreground">
							{t(
								'Bu mashqda hech narsa saqlanmadi — faqat takrorlash uchun. Haqiqiy progress “Mashq qilish” bo‘limida hisoblanadi.',
							)}
						</p>
						<div className="mt-1 flex gap-2">
							<Button variant="outline" onClick={restart}>
								{t('Qaytadan')}
							</Button>
							<Button onClick={onClose}>{t('Yopish')}</Button>
						</div>
					</div>
				) : (
					<div className="flex h-full flex-col">
						{truncated && (
							<div className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-center text-xs text-amber-700 dark:bg-amber-950/30 dark:text-amber-400">
								{t('Katta guruh: {{shown}}/{{total}} soʻz mashq qilinmoqda', {
									shown: practiceCards.length,
									total: totalInGroup,
								})}
							</div>
						)}
						<div className="flex-1">
							<LearningSession
								key={attempt}
								cards={practiceCards}
								studentId={studentId}
								skipPronunciation
								onPhaseComplete={() => {
									/* practice = no backend write */
								}}
								onSessionComplete={() => setDone(true)}
							/>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
