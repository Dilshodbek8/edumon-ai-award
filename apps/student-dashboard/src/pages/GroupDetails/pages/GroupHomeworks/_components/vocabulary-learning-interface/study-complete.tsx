import { Button } from '@esm-front/shared-ui';
import { ArrowLeft, RotateCcw, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { routePaths } from '../../../../../../routes/route-paths';
import { DISPLAY_FONT } from '../homework-canvas';

interface Props {
	/** How many words the student went through in this session. */
	studiedCount: number;
	/** True = a zero-mutation practice replay (ungraded), not the first real learn. */
	isPractice?: boolean;
	/** Replay the game (practice mode). */
	onRestart?: () => void;
}

/**
 * Vocabulary learning/practice completion. NOTE: vocab learning is NOT
 * accuracy-graded (the games auto-correct, you can't "fail"), so this screen
 * celebrates words STUDIED — it deliberately shows no "accuracy %" (the old
 * version showed a misleading 0% for ungraded practice runs).
 */
export function StudyComplete({ studiedCount, isPractice, onRestart }: Props) {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const params = useParams<{ groupId: string }>();

	const handleBackToGroup = () => {
		navigate(`${routePaths.groups}/${params.groupId}`);
	};

	return (
		<div className="fixed inset-0 z-40 flex items-center justify-center px-4">
			<motion.div
				initial={{ opacity: 0, scale: 0.9, y: 20 }}
				animate={{ opacity: 1, scale: 1, y: 0 }}
				transition={{ type: 'spring', stiffness: 300, damping: 25 }}
				className="w-full max-w-sm overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_8px_40px_rgba(0,0,0,0.12)]"
			>
				<div className="h-1.5 bg-gradient-to-r from-emerald-400 to-green-600" />

				<div className="p-8">
					<div className="flex flex-col items-center gap-4 text-center">
						<motion.div
							initial={{ scale: 0, rotate: -30 }}
							animate={{ scale: 1, rotate: 0 }}
							transition={{
								type: 'spring',
								stiffness: 400,
								damping: 15,
								delay: 0.15,
							}}
							className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 ring-1 ring-inset ring-emerald-500/20"
						>
							<Trophy className="h-8 w-8" />
						</motion.div>

						<motion.div
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.25 }}
						>
							<h2
								style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.02em' }}
								className="text-2xl font-semibold text-foreground"
							>
								{isPractice ? t('Mashq tugadi!') : t("O'rganish yakunlandi!")}
							</h2>
							<p className="mt-1 text-sm text-muted-foreground">
								{isPractice
									? t('Zoʻr mashq! Xohlagancha takrorlashingiz mumkin.')
									: t('Barakalla! Davom etib mustahkamlang.')}
							</p>
						</motion.div>

						{/* Words studied — the meaningful, positive signal. */}
						<motion.div
							initial={{ opacity: 0, scale: 0.8 }}
							animate={{ opacity: 1, scale: 1 }}
							transition={{ delay: 0.35 }}
							className="inline-flex items-baseline gap-2 rounded-2xl bg-emerald-50 px-6 py-3 dark:bg-emerald-950/30"
						>
							<span className="text-4xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
								{studiedCount}
							</span>
							<span className="text-sm font-medium text-muted-foreground">
								{isPractice ? t("so'z takrorlandi") : t("so'z o'rganildi")}
							</span>
						</motion.div>
					</div>

					<motion.div
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.5 }}
						className="mt-7 flex flex-col gap-2.5"
					>
						{onRestart && (
							<Button
								variant="outline"
								size="lg"
								onClick={onRestart}
								className="h-12 w-full rounded-xl"
							>
								<RotateCcw className="mr-2 h-4 w-4" />
								{t('Yana oʻrganish')}
							</Button>
						)}

						<Button
							size="lg"
							onClick={handleBackToGroup}
							className="h-12 w-full rounded-xl text-base font-semibold"
						>
							<ArrowLeft className="mr-2 h-4 w-4" />
							{t('Guruhga qaytish')}
						</Button>
					</motion.div>

					<motion.p
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ delay: 0.65 }}
						className="mt-5 border-t border-border/60 pt-5 text-center text-xs text-muted-foreground"
					>
						{t('Eng yaxshi natija uchun har kuni takrorlang!')}
					</motion.p>
				</div>
			</motion.div>
		</div>
	);
}
