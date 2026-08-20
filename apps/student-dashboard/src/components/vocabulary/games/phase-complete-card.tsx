import { Button } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { ArrowRight, RotateCcw, Sparkles, CheckCircle2 } from 'lucide-react';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

interface Props {
	title: string;
	cardCount: number;
	nextStepLabel: string;
	nextStepDescription: string;
	onContinue: () => void;
	onRepeat?: () => void;
	showConfetti?: boolean;
	className?: string;
}

/**
 * Reusable phase completion card with confetti effect
 * Used after COMPREHENSION, RECOGNITION, and other phases
 */
export function PhaseCompleteCard({
	title,
	cardCount,
	nextStepLabel,
	nextStepDescription,
	onContinue,
	onRepeat,
	showConfetti: initialShowConfetti = true,
	className = '',
}: Props) {
	const { t } = useTranslation();
	const { width, height } = useWindowSize();
	const [showConfetti, setShowConfetti] = useState(initialShowConfetti);

	// Scroll to top when component mounts
	useEffect(() => {
		window.scrollTo({ top: 0, behavior: 'instant' });
	}, []);

	// Auto-hide confetti after animation
	useEffect(() => {
		if (initialShowConfetti) {
			setShowConfetti(true);
		}
	}, [initialShowConfetti]);

	return (
		<div
			className={`fixed inset-0 z-40 flex items-center justify-center px-4 ${className}`}
		>
			{/* Confetti */}
			{showConfetti && (
				<Confetti
					width={width}
					height={height}
					recycle={false}
					numberOfPieces={200}
					gravity={0.2}
					onConfettiComplete={() => setShowConfetti(false)}
				/>
			)}

			{/* Card */}
			<motion.div
				initial={{ opacity: 0, scale: 0.9, y: 20 }}
				animate={{ opacity: 1, scale: 1, y: 0 }}
				transition={{ type: 'spring', stiffness: 300, damping: 25 }}
				className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_40px_rgba(0,0,0,0.1)] border border-slate-200/60 dark:border-slate-700/60 overflow-hidden"
			>
				{/* Top gradient accent */}
				<div className="h-1.5 bg-gradient-to-r from-emerald-400 via-green-500 to-emerald-600" />

				<div className="p-8 sm:p-10">
					<div className="flex flex-col items-center text-center gap-5">
						{/* Animated Icon */}
						<motion.div
							initial={{ scale: 0, rotate: -30 }}
							animate={{ scale: 1, rotate: 0 }}
							transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.15 }}
							className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-200 dark:shadow-none"
						>
							<Sparkles className="h-10 w-10 text-white" />
						</motion.div>

						{/* Title */}
						<motion.h2
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.25 }}
							className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100"
						>
							{title}
						</motion.h2>

						{/* Stats Badge */}
						<motion.div
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.35 }}
							className="inline-flex items-center gap-2.5 bg-emerald-50 dark:bg-emerald-950/30 px-5 py-2.5 rounded-2xl"
						>
							<span className="text-3xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
								{cardCount}
							</span>
							<span className="text-sm font-medium text-emerald-700/70 dark:text-emerald-400/70">
								{t("ta so'z")}
							</span>
						</motion.div>

						{/* Next Step Info */}
						<motion.div
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.45 }}
							className="w-full flex items-start gap-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4"
						>
							<div className="shrink-0 w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center mt-0.5">
								<CheckCircle2 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
							</div>
							<div className="text-left min-w-0">
								<p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">
									{nextStepLabel}
								</p>
								<p className="text-sm font-medium text-slate-700 dark:text-slate-300">
									{nextStepDescription}
								</p>
							</div>
						</motion.div>
					</div>

					{/* Buttons */}
					<motion.div
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.55 }}
						className="flex flex-col gap-2.5 mt-8"
					>
						<Button
							size="lg"
							onClick={onContinue}
							className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 shadow-md shadow-emerald-200/50 dark:shadow-none text-base font-semibold h-12"
						>
							{t('Davom etish')}
							<ArrowRight className="ml-2 h-5 w-5" />
						</Button>
						{onRepeat && (
							<Button
								size="lg"
								variant="outline"
								onClick={onRepeat}
								className="w-full rounded-xl border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 h-12"
							>
								<RotateCcw className="mr-2 h-4 w-4" />
								{t("Qaytadan ko'rish")}
							</Button>
						)}
					</motion.div>
				</div>
			</motion.div>
		</div>
	);
}
