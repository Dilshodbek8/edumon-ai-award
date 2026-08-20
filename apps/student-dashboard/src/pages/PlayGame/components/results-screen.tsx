import { Button, Card, CardContent, cn } from '@esm-front/shared-ui';
import {
	ArrowRight,
	CheckCircle2,
	ChevronUp,
	Clock,
	Coins,
	Crown,
	Home,
	Target,
	Trophy,
	XCircle,
	Zap,
} from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import type { FinalResults } from '../types';

interface Props {
	readonly results: FinalResults | null;
	readonly participantId: string;
	readonly onBackToDashboard: () => void;
}

export const ResultsScreen: FC<Props> = ({
	results,
	participantId,
	onBackToDashboard,
}) => {
	const { t } = useTranslation();

	if (!results) {
		return null;
	}

	const playerResult = results.finalRankings.find(
		(r) => r.participantId === participantId,
	);
	const coinsEarned = results.rewards.coins[participantId] || 0;
	const accuracy = playerResult
		? Math.round(
				(playerResult.correctAnswers / (playerResult.totalAnswered || 1)) * 100,
			)
		: 0;

	return (
		<div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
			<div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
				{/* Header with rank */}
				<div className="text-center pt-4">
					<div
						className={cn(
							'inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4 shadow-lg',
							playerResult?.rank === 1 &&
								'bg-gradient-to-br from-amber-400 to-yellow-500',
							playerResult?.rank === 2 &&
								'bg-gradient-to-br from-slate-300 to-slate-400',
							playerResult?.rank === 3 &&
								'bg-gradient-to-br from-orange-400 to-amber-500',
							(!playerResult || playerResult.rank > 3) &&
								'bg-gradient-to-br from-blue-500 to-indigo-600',
						)}
					>
						{playerResult?.rank === 1 ? (
							<Crown className="h-10 w-10 text-white" />
						) : (
							<span className="text-3xl font-bold text-white">
								{playerResult?.rank || '-'}
							</span>
						)}
					</div>
					<h1 className="text-2xl font-bold text-foreground">
						{playerResult?.rank === 1 && t("Ajoyib! Siz g'olib bo'ldingiz!")}
						{playerResult?.rank === 2 && t("A'lo natija!")}
						{playerResult?.rank === 3 && t('Yaxshi natija!')}
						{playerResult && playerResult.rank > 3 && t('Yaxshi harakat!')}
					</h1>
					<p className="text-sm text-muted-foreground mt-1">
						{playerResult?.nickname} — {playerResult?.rank}-{t("o'rin")} /{' '}
						{results.finalRankings.length} {t('ishtirokchi')}
					</p>
				</div>

				{/* Score + Coins row */}
				<div
					className={cn(
						'grid gap-3',
						coinsEarned > 0 ? 'grid-cols-2' : 'grid-cols-1',
					)}
				>
					<Card className="border-0 shadow-md bg-white dark:bg-slate-800">
						<CardContent className="p-5 text-center">
							<Zap className="h-5 w-5 text-primary mx-auto mb-1.5" />
							<p className="text-4xl font-extrabold text-primary tracking-tight">
								{(playerResult?.totalScore || 0).toLocaleString()}
							</p>
							<p className="text-xs text-muted-foreground mt-1 font-medium uppercase tracking-wider">
								{t('Jami ball')}
							</p>
						</CardContent>
					</Card>
					{coinsEarned > 0 && (
						<Card className="border-0 shadow-md bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/30">
							<CardContent className="p-5 text-center">
								<Coins className="h-5 w-5 text-amber-600 mx-auto mb-1.5" />
								<p className="text-4xl font-extrabold text-amber-600 tracking-tight">
									+{coinsEarned}
								</p>
								<p className="text-xs text-muted-foreground mt-1 font-medium uppercase tracking-wider">
									{t('Coin')}
								</p>
							</CardContent>
						</Card>
					)}
				</div>

				{/* Stats row */}
				<div className="grid grid-cols-3 gap-3">
					<Card className="border-0 shadow-sm bg-white dark:bg-slate-800">
						<CardContent className="p-4 text-center">
							<div className="flex items-center justify-center gap-1 mb-1">
								<CheckCircle2 className="h-4 w-4 text-emerald-500" />
							</div>
							<p className="text-2xl font-bold">
								<span className="text-emerald-600">
									{playerResult?.correctAnswers || 0}
								</span>
								<span className="text-muted-foreground text-lg">/</span>
								<span className="text-muted-foreground text-lg">
									{playerResult?.totalAnswered || 0}
								</span>
							</p>
							<p className="text-[11px] text-muted-foreground mt-0.5 font-medium">
								{t("To'g'ri javoblar")}
							</p>
						</CardContent>
					</Card>
					<Card className="border-0 shadow-sm bg-white dark:bg-slate-800">
						<CardContent className="p-4 text-center">
							<div className="flex items-center justify-center gap-1 mb-1">
								<Target className="h-4 w-4 text-blue-500" />
							</div>
							<p
								className={cn(
									'text-2xl font-bold',
									accuracy >= 80
										? 'text-emerald-600'
										: accuracy >= 50
											? 'text-blue-600'
											: 'text-orange-600',
								)}
							>
								{accuracy}%
							</p>
							<p className="text-[11px] text-muted-foreground mt-0.5 font-medium">
								{t('Aniqlik')}
							</p>
						</CardContent>
					</Card>
					<Card className="border-0 shadow-sm bg-white dark:bg-slate-800">
						<CardContent className="p-4 text-center">
							<div className="flex items-center justify-center gap-1 mb-1">
								<Clock className="h-4 w-4 text-violet-500" />
							</div>
							<p className="text-2xl font-bold text-violet-600">
								{playerResult
									? (playerResult.averageResponseTime / 1000).toFixed(1)
									: 0}
								<span className="text-base font-medium">s</span>
							</p>
							<p className="text-[11px] text-muted-foreground mt-0.5 font-medium">
								{t("O'rtacha vaqt")}
							</p>
						</CardContent>
					</Card>
				</div>

				{/* Podium - Top 3 */}
				{results.podium.first && (
					<Card className="border-0 shadow-md bg-white dark:bg-slate-800 overflow-hidden">
						<div className="px-5 pt-5 pb-3 flex items-center gap-2">
							<Trophy className="h-4 w-4 text-amber-500" />
							<h3 className="font-semibold text-sm">{t('Peshqadamlar')}</h3>
						</div>
						<CardContent className="px-5 pb-5 pt-0 space-y-2">
							{[results.podium.first, results.podium.second, results.podium.third]
								.filter(Boolean)
								.map((player, idx) => {
									const rank = idx + 1;
									const isMe = player!.participantId === participantId;
									return (
										<div
											key={player!.participantId}
											className={cn(
												'flex items-center gap-3 px-4 py-3 rounded-xl transition-colors',
												isMe
													? 'bg-primary/5 ring-1 ring-primary/20'
													: 'bg-slate-50 dark:bg-slate-700/50',
											)}
										>
											<div
												className={cn(
													'flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold text-white shrink-0',
													rank === 1 && 'bg-gradient-to-br from-amber-400 to-yellow-500',
													rank === 2 && 'bg-gradient-to-br from-slate-400 to-slate-500',
													rank === 3 && 'bg-gradient-to-br from-orange-400 to-amber-500',
												)}
											>
												{rank}
											</div>
											<div className="flex-1 min-w-0">
												<p
													className={cn(
														'font-semibold text-sm truncate',
														isMe && 'text-primary',
													)}
												>
													{player!.nickname}
													{isMe && (
														<span className="ml-1.5 text-[10px] font-medium bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
															{t('Siz')}
														</span>
													)}
												</p>
											</div>
											<p className="font-bold text-sm tabular-nums">
												{player!.totalScore.toLocaleString()}
											</p>
										</div>
									);
								})}
						</CardContent>
					</Card>
				)}

				{/* Full leaderboard (remaining players) */}
				{results.finalRankings.length > 3 && (
					<Card className="border-0 shadow-md bg-white dark:bg-slate-800 overflow-hidden">
						<div className="px-5 pt-5 pb-3 flex items-center gap-2">
							<ChevronUp className="h-4 w-4 text-muted-foreground" />
							<h3 className="font-semibold text-sm">{t('Barcha ishtirokchilar')}</h3>
						</div>
						<CardContent className="px-5 pb-5 pt-0 space-y-1.5">
							{results.finalRankings
								.sort((a, b) => a.rank - b.rank)
								.slice(3)
								.map((player) => {
									const isMe = player.participantId === participantId;
									return (
										<div
											key={player.participantId}
											className={cn(
												'flex items-center gap-3 px-3 py-2.5 rounded-lg',
												isMe
													? 'bg-primary/5 ring-1 ring-primary/20'
													: 'hover:bg-slate-50 dark:hover:bg-slate-700/50',
											)}
										>
											<span className="text-xs font-medium text-muted-foreground w-6 text-center tabular-nums">
												{player.rank}
											</span>
											<span
												className={cn(
													'flex-1 text-sm truncate',
													isMe && 'font-semibold text-primary',
												)}
											>
												{player.nickname}
												{isMe && (
													<span className="ml-1.5 text-[10px] font-medium bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
														{t('Siz')}
													</span>
												)}
											</span>
											<span className="text-sm font-semibold tabular-nums">
												{player.totalScore.toLocaleString()}
											</span>
										</div>
									);
								})}
						</CardContent>
					</Card>
				)}

				{/* Card-by-card breakdown */}
				{results.myCardResults && results.myCardResults.length > 0 && (
					<Card className="border-0 shadow-md bg-white dark:bg-slate-800 overflow-hidden">
						<div className="px-5 pt-5 pb-3">
							<h3 className="font-semibold text-sm">{t('Batafsil javoblar')}</h3>
							<p className="text-xs text-muted-foreground mt-0.5">
								{playerResult?.correctAnswers || 0} / {playerResult?.totalAnswered || 0}{' '}
								{t("to'g'ri")}
							</p>
						</div>
						<CardContent className="px-5 pb-5 pt-0">
							<div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
								{results.myCardResults.map((card, index) => (
									<div
										key={card.cardId}
										className={cn(
											'flex items-center gap-3 p-3 rounded-xl border',
											card.wasCorrect
												? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800/50 dark:bg-emerald-950/20'
												: 'border-red-200 bg-red-50/50 dark:border-red-800/50 dark:bg-red-950/20',
										)}
									>
										<div className="shrink-0">
											{card.wasCorrect ? (
												<CheckCircle2 className="h-5 w-5 text-emerald-500" />
											) : (
												<XCircle className="h-5 w-5 text-red-500" />
											)}
										</div>
										<div className="flex-1 min-w-0">
											<p className="font-semibold text-sm">{card.front}</p>
											{!card.wasCorrect && (
												<div className="flex items-center gap-1.5 mt-1">
													<span className="text-xs text-red-600 line-through">
														{card.submittedAnswer}
													</span>
													<ArrowRight className="h-3 w-3 text-muted-foreground" />
													<span className="text-xs font-medium text-emerald-600">
														{card.back}
													</span>
												</div>
											)}
										</div>
										<div className="shrink-0 text-right">
											{card.pointsEarned > 0 && (
												<p className="text-xs font-bold text-primary">
													+{card.pointsEarned}
												</p>
											)}
											<p className="text-[10px] text-muted-foreground tabular-nums">
												{(card.responseTimeMs / 1000).toFixed(1)}s
											</p>
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				)}

				{/* Back button */}
				<Button
					onClick={onBackToDashboard}
					size="lg"
					className="w-full h-14 text-base font-semibold gap-2 shadow-md"
				>
					<Home className="h-5 w-5" />
					{t('Boshqaruv paneliga qaytish')}
				</Button>

				<div className="h-4" />
			</div>
		</div>
	);
};
