import { Button, cn } from '@esm-front/shared-ui';
import type { FileDto } from '@esm-front/shared';
import { useFileUrl } from '@esm-front/shared/hooks';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, Sparkles, ArrowLeftRight } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CardImage } from '../card-image';

interface MatchingPair {
	id: string;
	sourceText: string;
	targetText: string;
	imageFileId?: string;
	imageFile?: FileDto;
	audioFileId?: string;
	audioFile?: FileDto;
}

function useCardAudio(audioFileId?: string, audioFile?: FileDto) {
	const audioRef = useRef<HTMLAudioElement | null>(null);
	const { url } = useFileUrl({ fileId: audioFileId, file: audioFile });

	const play = useCallback(() => {
		if (!url) return;
		if (!audioRef.current) {
			audioRef.current = new Audio(url);
		} else {
			audioRef.current.src = url;
		}
		audioRef.current.currentTime = 0;
		audioRef.current.play().catch(() => {});
	}, [url]);

	return { play, hasAudio: !!(audioFileId || audioFile?.id) };
}

interface Props {
	pairs: MatchingPair[];
	onComplete: (matchedCardIds: string[]) => void;
	className?: string;
}

const BATCH_SIZE = 5;

// Word card (left side)
interface DraggableWordProps {
	id: string;
	sourceText: string;
	imageFileId?: string;
	imageFile?: FileDto;
	audioFileId?: string;
	audioFile?: FileDto;
	isMatched: boolean;
	isSelected: boolean;
	disabled?: boolean;
	index: number;
	onClick: () => void;
}

function DraggableWord({
	sourceText,
	imageFileId,
	imageFile,
	audioFileId,
	audioFile,
	isMatched,
	isSelected,
	disabled,
	index,
	onClick,
}: DraggableWordProps) {
	const { play } = useCardAudio(audioFileId, audioFile);

	const handleClick = () => {
		play();
		onClick();
	};
	return (
		<motion.button
			type="button"
			onClick={handleClick}
			disabled={disabled || isMatched}
			initial={{ opacity: 0, x: -20 }}
			animate={{ opacity: 1, x: 0 }}
			transition={{
				delay: index * 0.06,
				type: 'spring',
				stiffness: 300,
				damping: 24,
			}}
			whileHover={!isMatched && !disabled ? { scale: 1.02 } : undefined}
			whileTap={!isMatched && !disabled ? { scale: 0.97 } : undefined}
			className={cn(
				'relative flex items-center gap-3 p-3.5 rounded-2xl border-2 transition-colors select-none w-full flex-1',
				'bg-white dark:bg-slate-900 shadow-[0_2px_12px_rgba(0,0,0,0.06)]',
				isMatched
					? 'border-emerald-400 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 shadow-emerald-100 dark:shadow-none'
					: isSelected
						? 'border-indigo-500 dark:border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/30 shadow-indigo-100 dark:shadow-none ring-2 ring-indigo-200 dark:ring-indigo-800'
						: 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 hover:shadow-md cursor-pointer',
				disabled && !isMatched && 'opacity-40 cursor-not-allowed',
			)}
		>
			{(imageFileId || imageFile) && (
				<div className="shrink-0 w-11 h-11 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 ring-1 ring-slate-200/60 dark:ring-slate-700/60">
					<CardImage
						imageFileId={imageFileId}
						file={imageFile}
						alt={sourceText}
						className="w-full h-full object-cover"
					/>
				</div>
			)}

			<span
				className={cn(
					'font-semibold text-[15px] text-left line-clamp-2 flex-1',
					isMatched
						? 'text-emerald-600 dark:text-emerald-400'
						: isSelected
							? 'text-indigo-600 dark:text-indigo-400'
							: 'text-slate-800 dark:text-slate-100',
				)}
			>
				{sourceText}
			</span>

			{isMatched && (
				<motion.div
					initial={{ scale: 0 }}
					animate={{ scale: 1 }}
					transition={{ type: 'spring', stiffness: 500, damping: 20 }}
				>
					<CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
				</motion.div>
			)}
		</motion.button>
	);
}

// Translation card (right side)
interface TranslationCardProps {
	id: string;
	targetText: string;
	audioFileId?: string;
	audioFile?: FileDto;
	isMatched: boolean;
	isSelected: boolean;
	wrongAttempt: boolean;
	disabled?: boolean;
	index: number;
	onClick: () => void;
}

function TranslationCard({
	targetText,
	audioFileId,
	audioFile,
	isMatched,
	isSelected,
	wrongAttempt,
	disabled,
	index,
	onClick,
}: TranslationCardProps) {
	const { play } = useCardAudio(audioFileId, audioFile);

	const handleClick = () => {
		play();
		onClick();
	};

	return (
		<motion.button
			type="button"
			onClick={handleClick}
			disabled={disabled || isMatched}
			initial={{ opacity: 0, x: 20 }}
			animate={{
				opacity: 1,
				x: 0,
				...(wrongAttempt ? { x: [0, -8, 8, -8, 8, 0] } : {}),
			}}
			transition={
				wrongAttempt
					? { duration: 0.4, ease: 'easeInOut' }
					: { delay: index * 0.06, type: 'spring', stiffness: 300, damping: 24 }
			}
			whileHover={!isMatched && !disabled ? { scale: 1.02 } : undefined}
			whileTap={!isMatched && !disabled ? { scale: 0.97 } : undefined}
			className={cn(
				'relative flex items-center justify-center p-3.5 rounded-2xl border-2 transition-colors select-none w-full flex-1',
				'bg-white dark:bg-slate-900 shadow-[0_2px_12px_rgba(0,0,0,0.06)]',
				isMatched
					? 'border-emerald-400 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 shadow-emerald-100 dark:shadow-none'
					: isSelected
						? 'border-indigo-500 dark:border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/30 shadow-indigo-100 dark:shadow-none ring-2 ring-indigo-200 dark:ring-indigo-800'
						: wrongAttempt
							? 'border-red-400 dark:border-red-500 bg-red-50 dark:bg-red-950/30'
							: 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 hover:shadow-md cursor-pointer',
				disabled && !isMatched && 'opacity-40 cursor-not-allowed',
			)}
		>
			<span
				className={cn(
					'font-medium text-[15px] text-center line-clamp-2',
					isMatched
						? 'text-emerald-600 dark:text-emerald-400'
						: isSelected
							? 'text-indigo-600 dark:text-indigo-400'
							: wrongAttempt
								? 'text-red-600 dark:text-red-400'
								: 'text-slate-600 dark:text-slate-300',
				)}
			>
				{targetText}
			</span>

			{isMatched && (
				<motion.div
					initial={{ scale: 0 }}
					animate={{ scale: 1 }}
					transition={{ type: 'spring', stiffness: 500, damping: 20 }}
					className="absolute right-3"
				>
					<CheckCircle className="w-5 h-5 text-emerald-500" />
				</motion.div>
			)}
		</motion.button>
	);
}

export function MatchingGameDnd({ pairs, onComplete, className }: Props) {
	const { t } = useTranslation();

	// Ref to prevent calling onComplete multiple times
	const completedRef = useRef(false);

	// Pagination state
	const [currentRound, setCurrentRound] = useState(0);
	const totalRounds = Math.ceil(pairs.length / BATCH_SIZE);

	// Get pairs for current round
	const currentPairs = useMemo(() => {
		const start = currentRound * BATCH_SIZE;
		return pairs.slice(start, start + BATCH_SIZE);
	}, [pairs, currentRound]);

	// Shuffle translations for current round
	const shuffledTranslations = useMemo(() => {
		const translations = currentPairs.map((p) => ({
			id: p.id,
			targetText: p.targetText,
			audioFileId: p.audioFileId,
			audioFile: p.audioFile,
		}));
		// Fisher-Yates shuffle
		for (let i = translations.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[translations[i], translations[j]] = [translations[j], translations[i]];
		}
		return translations;
	}, [currentPairs]);

	// Tracking state
	const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
	const [allMatchedIds, setAllMatchedIds] = useState<string[]>([]);
	const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
	const [selectedTranslationId, setSelectedTranslationId] = useState<
		string | null
	>(null);
	const [wrongAttemptId, setWrongAttemptId] = useState<string | null>(null);
	const [roundComplete, setRoundComplete] = useState(false);

	// Handle word card click
	const handleWordClick = useCallback(
		(id: string) => {
			if (matchedIds.has(id)) return;

			setSelectedWordId((prev) => (prev === id ? null : id));
		},
		[matchedIds],
	);

	// Handle translation card click
	const handleTranslationClick = useCallback(
		(id: string) => {
			if (matchedIds.has(id)) return;

			if (selectedWordId) {
				// Check if correct match
				if (selectedWordId === id) {
					// Correct match!
					setMatchedIds((prev) => new Set([...prev, selectedWordId]));
					setAllMatchedIds((prev) => [...prev, selectedWordId]);
					setSelectedWordId(null);
					setSelectedTranslationId(null);

					// Check if round complete
					if (matchedIds.size + 1 === currentPairs.length) {
						setRoundComplete(true);
					}
				} else {
					// Wrong match - show shake animation
					setWrongAttemptId(id);
					setTimeout(() => {
						setWrongAttemptId(null);
						setSelectedWordId(null);
						setSelectedTranslationId(null);
					}, 500);
				}
			} else {
				// Select translation first (alternative flow)
				setSelectedTranslationId((prev) => (prev === id ? null : id));
			}
		},
		[selectedWordId, matchedIds, currentPairs.length],
	);

	// Handle click when translation is selected first
	useEffect(() => {
		if (selectedTranslationId && selectedWordId) {
			// Both selected, check match
			if (selectedWordId === selectedTranslationId) {
				// Correct match!
				setMatchedIds((prev) => new Set([...prev, selectedWordId]));
				setAllMatchedIds((prev) => [...prev, selectedWordId]);
				setSelectedWordId(null);
				setSelectedTranslationId(null);

				// Check if round complete
				if (matchedIds.size + 1 === currentPairs.length) {
					setRoundComplete(true);
				}
			} else {
				// Wrong match
				setWrongAttemptId(selectedTranslationId);
				setTimeout(() => {
					setWrongAttemptId(null);
					setSelectedWordId(null);
					setSelectedTranslationId(null);
				}, 500);
			}
		}
	}, [selectedWordId, selectedTranslationId, matchedIds, currentPairs.length]);

	const handleNextRound = useCallback(() => {
		if (currentRound < totalRounds - 1) {
			setCurrentRound((prev) => prev + 1);
			setMatchedIds(new Set());
			setRoundComplete(false);
			setSelectedWordId(null);
			setSelectedTranslationId(null);
		} else if (!completedRef.current) {
			// All rounds complete - auto advance after brief delay
			// Use ref to prevent calling onComplete multiple times
			completedRef.current = true;
			setTimeout(() => {
				onComplete(allMatchedIds);
			}, 500);
		}
	}, [currentRound, totalRounds, allMatchedIds, onComplete]);

	// Auto-advance when last round completes - immediately go to PhaseCompleteCard
	useEffect(() => {
		if (
			roundComplete &&
			currentRound === totalRounds - 1 &&
			!completedRef.current
		) {
			// Last round complete - immediately advance (PhaseCompleteCard will show)
			// Use ref to prevent calling onComplete multiple times (which causes infinite loop)
			completedRef.current = true;
			onComplete(allMatchedIds);
		}
	}, [roundComplete, currentRound, totalRounds, allMatchedIds, onComplete]);

	const progress = (matchedIds.size / currentPairs.length) * 100;

	return (
		<div className={cn('flex flex-col items-center h-full', className)}>
			{/* Header */}
			<div className="text-center space-y-3 mb-6 w-full max-w-2xl px-4">
				{/* Badge */}
				<div>
					<span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-semibold uppercase tracking-wide">
						<ArrowLeftRight className="w-3.5 h-3.5" />
						{t("So'zlarni tarjimalari bilan moslang")}
					</span>
				</div>

				{/* Progress bar & counters */}
				<div className="flex items-center gap-3">
					{totalRounds > 1 && (
						<span className="shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">
							{t('Raund')} {currentRound + 1}/{totalRounds}
						</span>
					)}
					<div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
						<motion.div
							className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full"
							initial={{ width: 0 }}
							animate={{ width: `${progress}%` }}
							transition={{ type: 'spring', stiffness: 200, damping: 25 }}
						/>
					</div>
					<span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
						<span className="text-indigo-500 dark:text-indigo-400">
							{matchedIds.size}
						</span>
						<span className="text-slate-400">/</span>
						<span>{currentPairs.length}</span>
					</span>
				</div>
			</div>

			{/* Game Grid */}
			<div className="flex-1 flex flex-col w-full min-h-0">
				<AnimatePresence mode="wait">
					{!roundComplete ? (
						<motion.div
							key={`round-${currentRound}`}
							initial={{ opacity: 0, y: 12 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -12 }}
							transition={{ duration: 0.3 }}
							className="w-full max-w-2xl mx-auto flex-1 flex flex-col px-4"
						>
							{/* Column headers */}
							<div className="grid grid-cols-2 gap-4 mb-3 shrink-0">
								<p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-center">
									{t("So'zlar")}
								</p>
								<p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-center">
									{t('Tarjimalar')}
								</p>
							</div>

							<div className="grid grid-cols-2 gap-4 flex-1">
								{/* Left column - Words with images */}
								<div className="flex flex-col gap-2.5">
									{currentPairs.map((pair, i) => (
										<DraggableWord
											key={pair.id}
											id={pair.id}
											sourceText={pair.sourceText}
											imageFileId={pair.imageFileId}
											imageFile={pair.imageFile}
											audioFileId={pair.audioFileId}
											audioFile={pair.audioFile}
											isMatched={matchedIds.has(pair.id)}
											isSelected={selectedWordId === pair.id}
											index={i}
											onClick={() => handleWordClick(pair.id)}
										/>
									))}
								</div>

								{/* Right column - Translations (shuffled) */}
								<div className="flex flex-col gap-2.5">
									{shuffledTranslations.map((trans, i) => (
										<TranslationCard
											key={trans.id}
											id={trans.id}
											targetText={trans.targetText}
											audioFileId={trans.audioFileId}
											audioFile={trans.audioFile}
											isMatched={matchedIds.has(trans.id)}
											isSelected={selectedTranslationId === trans.id}
											wrongAttempt={wrongAttemptId === trans.id}
											index={i}
											onClick={() => handleTranslationClick(trans.id)}
										/>
									))}
								</div>
							</div>

							{/* Instruction hint */}
							{matchedIds.size === 0 && !selectedWordId && !selectedTranslationId && (
								<motion.p
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									transition={{ delay: 0.5 }}
									className="text-center text-xs text-slate-400 dark:text-slate-500 mt-3 shrink-0"
								>
									{t("So'zni tanlang, keyin uning tarjimasini bosing")}
								</motion.p>
							)}
						</motion.div>
					) : (
						/* Round complete */
						<motion.div
							key="round-complete"
							initial={{ opacity: 0, scale: 0.95 }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0 }}
							className="text-center space-y-5 py-8"
						>
							<motion.div
								initial={{ scale: 0, rotate: -20 }}
								animate={{ scale: 1, rotate: 0 }}
								transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.1 }}
								className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30"
							>
								<Sparkles className="w-8 h-8 text-emerald-500" />
							</motion.div>
							<motion.p
								initial={{ opacity: 0, y: 10 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: 0.25 }}
								className="text-xl font-bold text-slate-800 dark:text-slate-100"
							>
								{currentRound < totalRounds - 1
									? t('Raund yakunlandi!')
									: t('Barcha juftliklar topildi!')}
							</motion.p>
							<motion.div
								initial={{ opacity: 0, y: 10 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: 0.4 }}
							>
								<Button onClick={handleNextRound} size="lg" className="rounded-xl px-8">
									{currentRound < totalRounds - 1
										? t('Keyingi raund')
										: t('Davom etish')}
								</Button>
							</motion.div>
						</motion.div>
					)}
				</AnimatePresence>
			</div>
		</div>
	);
}
