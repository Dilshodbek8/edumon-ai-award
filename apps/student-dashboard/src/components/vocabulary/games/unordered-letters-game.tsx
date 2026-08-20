import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@esm-front/shared-ui';
import type { FileDto } from '@esm-front/shared';
import { useFileUrl } from '@esm-front/shared/hooks';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, AlertCircle, Lightbulb } from 'lucide-react';

interface Props {
	prompt: string; // Translation to show
	correctAnswer: string;
	shuffledLetters: string[];
	hint?: string;
	audioFileId?: string;
	audioFile?: FileDto;
	onSubmit: (
		userInput: string,
		isCorrect: boolean,
		responseTimeMs: number,
		hintsUsed: number,
	) => void;
	className?: string;
}

export function UnorderedLettersGame({
	prompt,
	correctAnswer,
	shuffledLetters,
	hint,
	audioFileId,
	audioFile,
	onSubmit,
	className,
}: Props) {
	const { t } = useTranslation();
	const [availableLetters, setAvailableLetters] = useState<
		{ letter: string; index: number; used: boolean }[]
	>([]);
	const [selectedLetters, setSelectedLetters] = useState<
		{ letter: string; originalIndex: number }[]
	>([]);
	const [completed, setCompleted] = useState(false);
	const [showError, setShowError] = useState(false);
	const [showHint, setShowHint] = useState(false);
	const [hintsUsed, setHintsUsed] = useState(0);
	const [startTime] = useState(Date.now());
	const hasSubmittedRef = useRef(false);
	const audioRef = useRef<HTMLAudioElement | null>(null);

	const { url: audioUrl } = useFileUrl({ fileId: audioFileId, file: audioFile });

	const playAudio = useCallback(() => {
		if (!audioUrl) return;
		if (!audioRef.current) {
			audioRef.current = new Audio(audioUrl);
		} else {
			audioRef.current.src = audioUrl;
		}
		audioRef.current.currentTime = 0;
		audioRef.current.play().catch(() => {});
	}, [audioUrl]);

	// Initialize available letters
	useEffect(() => {
		setAvailableLetters(
			shuffledLetters.map((letter, index) => ({
				letter,
				index,
				used: false,
			})),
		);
		setSelectedLetters([]);
		setCompleted(false);
		setShowError(false);
		hasSubmittedRef.current = false;
	}, [shuffledLetters]);

	const currentWord = selectedLetters.map((l) => l.letter).join('');
	const nextExpectedLetter =
		correctAnswer[selectedLetters.length]?.toLowerCase();

	// Check if word is complete and auto-submit
	useEffect(() => {
		if (
			currentWord.length === correctAnswer.length &&
			!completed &&
			!hasSubmittedRef.current
		) {
			const isCorrect = currentWord.toLowerCase() === correctAnswer.toLowerCase();
			if (isCorrect) {
				hasSubmittedRef.current = true;
				setCompleted(true);
				playAudio();
				const timeTaken = Date.now() - startTime;
				// Small delay to show the completed word before advancing
				setTimeout(() => {
					onSubmit(currentWord, true, timeTaken, hintsUsed);
				}, 1200);
			}
		}
	}, [currentWord, correctAnswer, completed, startTime, hintsUsed, onSubmit]);

	const handleLetterClick = useCallback(
		(letterObj: { letter: string; index: number }) => {
			if (completed) return;

			const clickedLetter = letterObj.letter.toLowerCase();

			// Check if this is the correct next letter
			if (clickedLetter === nextExpectedLetter) {
				// Correct letter - add it
				setAvailableLetters((prev) =>
					prev.map((l) => (l.index === letterObj.index ? { ...l, used: true } : l)),
				);
				setSelectedLetters((prev) => [
					...prev,
					{ letter: letterObj.letter, originalIndex: letterObj.index },
				]);
			} else {
				// Wrong letter - show error pulse
				setShowError(true);
				setTimeout(() => {
					setShowError(false);
				}, 600);
			}
		},
		[completed, nextExpectedLetter],
	);

	const handleShowHint = () => {
		setShowHint(true);
		setHintsUsed((prev) => prev + 1);
	};

	// Create empty slots for remaining letters
	const emptySlots = correctAnswer.length - selectedLetters.length;

	return (
		<motion.div
			className={cn(
				'flex flex-col items-center p-6 rounded-3xl bg-white dark:bg-slate-900 shadow-[0_2px_8px_rgba(0,0,0,0.04),0_4px_24px_rgba(0,0,0,0.06)] w-[380px] mx-auto',
				className,
			)}
			animate={{
				backgroundColor: showError ? 'rgb(254, 226, 226)' : undefined,
			}}
			transition={{ duration: 0.3 }}
		>
			{/* Header Badge */}
			<div className="mb-6">
				<span className="inline-block px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-semibold uppercase tracking-wide">
					{t("So'zni yig'ing")}
				</span>
			</div>

			{/* Prompt */}
			<div className="text-center mb-6">
				<p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
					{prompt}
				</p>
			</div>

			{/* Hint - Fixed height container */}
			<div className="h-9 mb-4 flex items-center justify-center">
				{hint && !completed && (
					<AnimatePresence mode="wait">
						{showHint ? (
							<motion.div
								key="hint-shown"
								initial={{ opacity: 0, y: -10 }}
								animate={{ opacity: 1, y: 0 }}
								className="flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-900/20 rounded-full"
							>
								<Lightbulb className="w-4 h-4 text-amber-500" />
								<span className="text-sm text-amber-700 dark:text-amber-400 font-medium">
									{t('Birinchi harf')}: <span className="font-bold">{hint}</span>
								</span>
							</motion.div>
						) : (
							<motion.button
								key="hint-button"
								initial={{ opacity: 0, y: -10 }}
								animate={{ opacity: 1, y: 0 }}
								onClick={handleShowHint}
								className="flex items-center gap-2 px-4 py-2 text-sm text-slate-500 hover:text-amber-600 dark:text-slate-400 dark:hover:text-amber-400 transition-colors"
							>
								<Lightbulb className="w-4 h-4" />
								{t("Maslahat ko'rish")}
							</motion.button>
						)}
					</AnimatePresence>
				)}
			</div>

			{/* Answer Slots */}
			<motion.div
				className="flex flex-wrap gap-2 justify-center mb-6 min-h-[56px]"
				animate={showError ? { x: [0, -10, 10, -10, 10, 0] } : { x: 0 }}
				transition={{ duration: 0.4, ease: 'easeInOut' }}
			>
				<AnimatePresence mode="popLayout">
					{selectedLetters.map((letterObj) => (
						<motion.div
							key={`answer-${letterObj.originalIndex}`}
							initial={{ scale: 0, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							exit={{ scale: 0, opacity: 0 }}
							transition={{ type: 'spring', stiffness: 500, damping: 30 }}
							className={cn(
								'w-12 h-12 flex items-center justify-center text-xl font-bold rounded-xl shadow-sm',
								completed
									? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-2 border-emerald-400'
									: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border-2 border-indigo-300 dark:border-indigo-600',
							)}
						>
							{letterObj.letter}
						</motion.div>
					))}
					{/* Empty placeholder slots */}
					{!completed &&
						Array.from({ length: emptySlots }).map((_, index) => (
							<motion.div
								key={`empty-${index}`}
								initial={{ opacity: 0 }}
								animate={{
									opacity: 1,
									borderColor: showError ? 'rgb(248, 113, 113)' : undefined,
								}}
								transition={{ duration: 0.2 }}
								className="w-12 h-12 flex items-center justify-center rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700"
							/>
						))}
				</AnimatePresence>
			</motion.div>

			{/* Available Letters - min height keeps short words stable; grows (no
			    overflow) when a long word wraps the tiles onto several rows. */}
			<div className="min-h-[60px] flex items-start justify-center">
				<AnimatePresence>
					{!completed && (
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: 20 }}
							className="flex flex-wrap gap-2 justify-center"
						>
							{availableLetters.map((letterObj) => (
								<motion.button
									key={letterObj.index}
									layout
									initial={{ scale: 1 }}
									whileHover={{ scale: 1.1 }}
									whileTap={{ scale: 0.95 }}
									animate={{
										opacity: letterObj.used ? 0 : 1,
										scale: letterObj.used ? 0.5 : 1,
									}}
									transition={{ type: 'spring', stiffness: 500, damping: 30 }}
									onClick={() => handleLetterClick(letterObj)}
									disabled={letterObj.used}
									className={cn(
										'w-12 h-12 flex items-center justify-center text-xl font-bold rounded-xl transition-colors',
										'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
										'hover:bg-slate-200 dark:hover:bg-slate-700',
										'border-2 border-slate-200 dark:border-slate-600',
										'shadow-sm',
										letterObj.used && 'pointer-events-none',
									)}
								>
									{letterObj.letter}
								</motion.button>
							))}
						</motion.div>
					)}
				</AnimatePresence>
			</div>

			{/* Feedback - Fixed height container to prevent card resize */}
			<div className="h-10 flex items-center justify-center mt-2">
				<AnimatePresence mode="wait">
					{completed && (
						<motion.div
							key="success"
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -10 }}
							className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-full"
						>
							<CheckCircle2 className="w-5 h-5 text-emerald-500" />
							<span className="text-emerald-700 dark:text-emerald-400 font-medium">
								{t("To'g'ri!")}
							</span>
						</motion.div>
					)}
					{showError && (
						<motion.div
							key="error"
							initial={{ opacity: 0, scale: 0.9 }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0, scale: 0.9 }}
							className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 rounded-full"
						>
							<AlertCircle className="w-5 h-5 text-red-500" />
							<span className="text-red-700 dark:text-red-400 font-medium">
								{t("Noto'g'ri harf")}
							</span>
						</motion.div>
					)}
				</AnimatePresence>
			</div>
		</motion.div>
	);
}
