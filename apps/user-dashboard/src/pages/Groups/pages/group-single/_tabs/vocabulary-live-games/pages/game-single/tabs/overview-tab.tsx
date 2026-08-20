import type {
	GameParticipantEntity,
	VocabularyLiveGameEntity,
} from '@esm-front/shared';
import { Badge, Button, cn } from '@esm-front/shared-ui';
import {
	Clock,
	Coins,
	Copy,
	Crown,
	Flame,
	Layers,
	Target,
	Trophy,
	Users,
	Wifi,
	WifiOff,
	Zap,
} from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { getGameModeLabel } from '../utils';

interface Props {
	readonly game: VocabularyLiveGameEntity;
	readonly participants?: GameParticipantEntity[];
}

export const OverviewTab: FC<Props> = ({ game, participants = [] }) => {
	const { t } = useTranslation();

	const handleCopyPin = () => {
		navigator.clipboard.writeText(game.pin);
		toast.success(t('PIN nusxalandi'));
	};

	const status = game.status?.toString() || '';

	const renderWaitingContent = () => {
		const recentJoins = participants.slice(-5).reverse();

		return (
			<div className="space-y-6">
				{/* PIN Hero Card */}
				<div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/10 p-6">
					<div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-primary/5" />
					<div className="absolute -right-4 -bottom-4 h-20 w-20 rounded-full bg-primary/5" />
					<div className="relative grid grid-cols-1 md:grid-cols-2 gap-6">
						{/* PIN */}
						<div>
							<p className="text-xs font-semibold text-primary uppercase tracking-wider mb-3">
								{t('PIN KOD')}
							</p>
							<div className="bg-background/80 backdrop-blur-sm rounded-xl p-5 text-center border border-border/50">
								<p className="text-5xl font-extrabold tracking-[0.3em] tabular-nums text-foreground">
									{game.pin}
								</p>
							</div>
							<Button
								onClick={handleCopyPin}
								variant="outline"
								size="sm"
								className="w-full mt-3"
							>
								<Copy className="mr-2 h-4 w-4" />
								{t('PIN ni nusxalash')}
							</Button>
						</div>

						{/* Quick Stats */}
						<div>
							<p className="text-xs font-semibold text-primary uppercase tracking-wider mb-3">
								{t('Tezkor statistika')}
							</p>
							<div className="space-y-2.5">
								{[
									{
										icon: Layers,
										label: t("O'yin turi"),
										value: (
											<Badge variant="secondary" className="font-medium">
												{getGameModeLabel(game.game_mode, undefined, false)}
											</Badge>
										),
									},
									{
										icon: Target,
										label: t('Kartochkalar'),
										value: (
											<span className="text-sm font-semibold">
												{Array.isArray(game.card_ids) ? game.card_ids.length : 0}
											</span>
										),
									},
									{
										icon: Clock,
										label: t('Vaqt'),
										value: (
											<span className="text-sm font-semibold">
												{game.time_limit_seconds}s / savol
											</span>
										),
									},
									{
										icon: Users,
										label: t("Qo'shildi"),
										value: (
											<span className="text-sm font-semibold text-emerald-600">
												{participants.length}/{game.max_players}
											</span>
										),
									},
									{
										icon: Coins,
										label: t('Mukofotlar'),
										value: (
											<span className="text-xs font-semibold text-amber-600">
												{game.coins_for_winner} / {game.coins_for_second} /{' '}
												{game.coins_for_third}
											</span>
										),
									},
								].map(({ icon: Icon, label, value }) => (
									<div
										key={label}
										className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-background/60 border border-border/30"
									>
										<div className="flex items-center gap-2 text-sm text-muted-foreground">
											<Icon className="h-3.5 w-3.5" />
											{label}
										</div>
										{value}
									</div>
								))}
							</div>
						</div>
					</div>
				</div>

				{/* Recent joins */}
				{recentJoins.length > 0 && (
					<div className="rounded-2xl border border-border/50 bg-card p-5">
						<div className="flex items-center gap-2 mb-4">
							<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-primary/10">
								<Users className="h-3.5 w-3.5 text-primary" />
							</div>
							<h3 className="font-semibold text-sm">{t("So'nggi qo'shilganlar")}</h3>
						</div>
						<div className="space-y-2">
							{recentJoins.map((participant) => (
								<div
									key={participant.id}
									className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-muted/50 hover:bg-muted/80 transition-colors"
								>
									<div className="flex items-center gap-3">
										<div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
											<span className="text-xs font-bold text-primary">
												{(participant.nickname || '?')[0].toUpperCase()}
											</span>
										</div>
										<span className="text-sm font-medium">
											{participant.nickname || participant.student_id}
										</span>
									</div>
									{participant.is_connected ? (
										<div className="flex items-center gap-1.5 text-emerald-600">
											<Wifi className="h-3.5 w-3.5" />
											<span className="text-xs font-medium">{t('Ulangan')}</span>
										</div>
									) : (
										<div className="flex items-center gap-1.5 text-orange-500">
											<WifiOff className="h-3.5 w-3.5" />
											<span className="text-xs font-medium">{t('Uzildi')}</span>
										</div>
									)}
								</div>
							))}
						</div>
					</div>
				)}

				{participants.length === 0 && (
					<div className="rounded-2xl border border-dashed border-border bg-muted/30 py-12 text-center">
						<div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
							<Users className="h-6 w-6 text-muted-foreground/60" />
						</div>
						<p className="text-sm font-medium text-muted-foreground">
							{t("Hali hech kim qo'shilmadi")}
						</p>
						<p className="text-xs text-muted-foreground/70 mt-1">
							PIN: <span className="font-bold tabular-nums">{game.pin}</span>
						</p>
					</div>
				)}
			</div>
		);
	};

	const renderActiveContent = () => {
		const topParticipants = [...participants]
			.sort((a, b) => (b.total_score || 0) - (a.total_score || 0))
			.slice(0, 5);

		const totalAnswered = participants.reduce(
			(sum, p) => sum + (p.correct_count || 0) + (p.incorrect_count || 0),
			0,
		);
		const totalCorrect = participants.reduce(
			(sum, p) => sum + (p.correct_count || 0),
			0,
		);
		const avgAccuracy =
			totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

		const totalCardsShown = (game.current_card_index ?? 0) + 1;
		const totalCards = Array.isArray(game.card_ids) ? game.card_ids.length : 0;
		const progress = Math.round((totalCardsShown / totalCards) * 100);
		const answeredCount = participants.filter(
			(p) => (p.correct_count || 0) + (p.incorrect_count || 0) >= totalCardsShown,
		).length;
		const participantAnswerRate =
			participants.length > 0
				? Math.round((answeredCount / participants.length) * 100)
				: 0;

		return (
			<div className="space-y-5">
				{/* Status banner */}
				{game.status === 'PAUSED' && (
					<div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-xl px-4 py-3 flex items-center gap-2">
						<Clock className="h-4 w-4 text-amber-600" />
						<span className="text-sm font-medium text-amber-700 dark:text-amber-400">
							{t("O'yin pauza qilingan")}
						</span>
					</div>
				)}

				{/* KPI Stats Row */}
				<div className="grid grid-cols-2 md:grid-cols-4 gap-3">
					<div className="text-center p-4 rounded-xl border border-primary/10 bg-primary/[0.03]">
						<div className="mx-auto mb-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
							<Target className="h-4 w-4 text-primary" />
						</div>
						<p className="text-2xl font-bold tabular-nums text-primary">
							{totalCardsShown}/{totalCards}
						</p>
						<p className="text-[11px] text-muted-foreground font-medium mt-0.5">
							{t('Savol')}
						</p>
					</div>
					<div className="text-center p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/30 bg-emerald-50 dark:bg-emerald-950/20">
						<div className="mx-auto mb-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/40">
							<Users className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
						</div>
						<p className="text-2xl font-bold tabular-nums text-emerald-600">
							{participants.length}
						</p>
						<p className="text-[11px] text-muted-foreground font-medium mt-0.5">
							{t('Ishtirokchilar')}
						</p>
					</div>
					<div className="text-center p-4 rounded-xl border border-blue-100 dark:border-blue-900/30 bg-blue-50 dark:bg-blue-950/20">
						<div className="mx-auto mb-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950/40">
							<Zap className="h-4 w-4 text-blue-600 dark:text-blue-400" />
						</div>
						<p className="text-2xl font-bold tabular-nums text-blue-600">
							{avgAccuracy}%
						</p>
						<p className="text-[11px] text-muted-foreground font-medium mt-0.5">
							{t('Aniqlik')}
						</p>
					</div>
					<div className="text-center p-4 rounded-xl border border-orange-100 dark:border-orange-900/30 bg-orange-50 dark:bg-orange-950/20">
						<div className="mx-auto mb-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-950/40">
							<Flame className="h-4 w-4 text-orange-600 dark:text-orange-400" />
						</div>
						<p className="text-2xl font-bold tabular-nums text-orange-500">
							{participants.reduce(
								(max, p) => Math.max(max, p.current_streak || 0),
								0,
							)}
						</p>
						<p className="text-[11px] text-muted-foreground font-medium mt-0.5">
							{t('Eng uzun seriya')}
						</p>
					</div>
				</div>

				{/* Progress bar */}
				<div className="rounded-2xl border border-border/50 bg-card p-4">
					<div className="flex items-center justify-between text-xs mb-2">
						<span className="text-muted-foreground font-medium">
							{t("O'yin jarayoni")}
						</span>
						<span className="font-semibold tabular-nums">{progress}%</span>
					</div>
					<div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
						<div
							className="bg-gradient-to-r from-primary to-primary/80 h-2.5 rounded-full transition-all duration-500"
							style={{ width: `${progress}%` }}
						/>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
					{/* Leaderboard */}
					<div className="rounded-2xl border border-border/50 bg-card p-5">
						<div className="flex items-center gap-2 mb-4">
							<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-amber-100 dark:bg-amber-950/40">
								<Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
							</div>
							<h3 className="font-semibold text-sm">{t('Top 5')}</h3>
						</div>
						{topParticipants.length > 0 ? (
							<div className="space-y-2">
								{topParticipants.map((participant, index) => (
									<div
										key={participant.id}
										className={cn(
											'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors',
											index === 0
												? 'bg-amber-50/80 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30'
												: 'bg-muted/50 hover:bg-muted/80',
										)}
									>
										<div
											className={cn(
												'flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold text-white shrink-0',
												index === 0 &&
													'bg-gradient-to-br from-amber-400 to-yellow-500 shadow-sm shadow-amber-200 dark:shadow-amber-900/30',
												index === 1 && 'bg-gradient-to-br from-slate-400 to-slate-500',
												index === 2 && 'bg-gradient-to-br from-orange-400 to-amber-500',
												index > 2 && 'bg-slate-300 dark:bg-slate-600',
											)}
										>
											{index + 1}
										</div>
										<div className="flex-1 min-w-0">
											<p className="text-sm font-medium truncate">
												{participant.nickname || participant.student_id}
											</p>
											{(participant.current_streak ?? 0) > 0 && (
												<div className="flex items-center gap-1 text-[10px] text-orange-500">
													<Flame className="h-3 w-3" />
													{participant.current_streak}x
												</div>
											)}
										</div>
										<p className="text-sm font-bold tabular-nums">
											{participant.total_score?.toLocaleString() || 0}
										</p>
									</div>
								))}
							</div>
						) : (
							<p className="text-center text-sm text-muted-foreground py-6">
								{t("Ma'lumot yo'q")}
							</p>
						)}
					</div>

					{/* Session stats */}
					<div className="rounded-2xl border border-border/50 bg-card p-5">
						<div className="flex items-center gap-2 mb-4">
							<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-primary/10">
								<Zap className="h-3.5 w-3.5 text-primary" />
							</div>
							<h3 className="font-semibold text-sm">{t('Sessiya statistikasi')}</h3>
						</div>
						<div className="space-y-4">
							<div>
								<div className="flex items-center justify-between mb-1.5">
									<span className="text-xs text-muted-foreground">
										{t('Javob berganlar')}
									</span>
									<span className="text-xs font-semibold tabular-nums">
										{answeredCount}/{participants.length}
									</span>
								</div>
								<div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
									<div
										className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-2.5 rounded-full transition-all duration-500"
										style={{ width: `${participantAnswerRate}%` }}
									/>
								</div>
							</div>

							<div>
								<div className="flex items-center justify-between mb-1.5">
									<span className="text-xs text-muted-foreground">
										{t("To'g'ri javoblar")}
									</span>
									<span className="text-xs font-semibold tabular-nums">
										{avgAccuracy}%
									</span>
								</div>
								<div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
									<div
										className="bg-gradient-to-r from-blue-500 to-blue-400 h-2.5 rounded-full transition-all duration-500"
										style={{ width: `${Math.min(100, avgAccuracy)}%` }}
									/>
								</div>
							</div>

							<div className="grid grid-cols-2 gap-3 pt-2">
								<div className="text-center p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
									<p className="text-2xl font-bold text-emerald-600 tabular-nums">
										{totalCorrect}
									</p>
									<p className="text-[11px] text-muted-foreground font-medium">
										{t("To'g'ri")}
									</p>
								</div>
								<div className="text-center p-4 bg-red-50 dark:bg-red-950/30 rounded-xl border border-red-100 dark:border-red-900/30">
									<p className="text-2xl font-bold text-red-500 tabular-nums">
										{totalAnswered - totalCorrect}
									</p>
									<p className="text-[11px] text-muted-foreground font-medium">
										{t("Noto'g'ri")}
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	};

	const renderEndedContent = () => {
		const sortedParticipants = [...participants].sort(
			(a, b) => (a.rank || 999) - (b.rank || 999),
		);
		const podium = sortedParticipants.slice(0, 3);

		const totalAnswered = participants.reduce(
			(sum, p) => sum + (p.correct_count || 0) + (p.incorrect_count || 0),
			0,
		);
		const totalCorrect = participants.reduce(
			(sum, p) => sum + (p.correct_count || 0),
			0,
		);
		const avgScore =
			participants.length > 0
				? Math.round(
						participants.reduce((sum, p) => sum + (p.total_score || 0), 0) /
							participants.length,
					)
				: 0;
		const avgAccuracy =
			totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

		return (
			<div className="space-y-6">
				{/* Header */}
				<div className="text-center py-4">
					<div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
						<Trophy className="h-6 w-6 text-primary" />
					</div>
					<h2 className="text-xl font-bold text-foreground">
						{t("O'yin tugallandi")}
					</h2>
					<p className="text-sm text-muted-foreground mt-1">
						{participants.length} {t('ishtirokchi')} ·{' '}
						{Array.isArray(game.card_ids) ? game.card_ids.length : 0} {t('savol')}
					</p>
				</div>

				{/* Podium */}
				{podium.length > 0 && (
					<div className="rounded-2xl border border-border/50 bg-card overflow-hidden">
						<div className="p-5">
							<div className="flex items-center gap-2 mb-4">
								<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-amber-100 dark:bg-amber-950/40">
									<Crown className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
								</div>
								<h3 className="font-semibold text-sm">{t('Peshqadamlar')}</h3>
							</div>
							<div className="space-y-2">
								{podium.map((p, idx) => {
									const rank = idx + 1;
									const total = (p.correct_count || 0) + (p.incorrect_count || 0);
									const acc =
										total > 0 ? Math.round(((p.correct_count || 0) / total) * 100) : 0;
									return (
										<div
											key={p.id}
											className={cn(
												'flex items-center gap-3 px-4 py-3 rounded-xl transition-colors',
												rank === 1
													? 'bg-gradient-to-r from-amber-50 to-yellow-50/50 dark:from-amber-950/30 dark:to-yellow-950/20 border border-amber-200/60 dark:border-amber-800/30'
													: 'bg-muted/50',
											)}
										>
											<div
												className={cn(
													'flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold text-white shrink-0',
													rank === 1 &&
														'bg-gradient-to-br from-amber-400 to-yellow-500 shadow-sm shadow-amber-200 dark:shadow-amber-900/30',
													rank === 2 && 'bg-gradient-to-br from-slate-400 to-slate-500',
													rank === 3 && 'bg-gradient-to-br from-orange-400 to-amber-500',
												)}
											>
												{rank === 1 ? <Crown className="h-4 w-4" /> : rank}
											</div>
											<div className="flex-1 min-w-0">
												<p className="text-sm font-semibold truncate">
													{p.nickname || p.student_id}
												</p>
												<p className="text-[11px] text-muted-foreground">
													{acc}% {t('aniqlik')}
												</p>
											</div>
											<div className="text-right shrink-0">
												<p className="text-sm font-bold tabular-nums">
													{p.total_score?.toLocaleString()}
												</p>
												<p className="text-[11px] text-emerald-600 font-medium">
													+
													{rank === 1
														? game.coins_for_winner
														: rank === 2
															? game.coins_for_second
															: game.coins_for_third}{' '}
													coin
												</p>
											</div>
										</div>
									);
								})}
							</div>
						</div>
					</div>
				)}

				{/* Summary stats */}
				<div className="grid grid-cols-3 gap-3">
					{[
						{
							icon: Zap,
							value: avgScore.toLocaleString(),
							label: t("O'rtacha ball"),
							color: 'primary',
							bg: 'bg-primary/5 border-primary/10',
							iconBg: 'bg-primary/10',
							iconColor: 'text-primary',
							valueColor: 'text-primary',
						},
						{
							icon: Target,
							value: `${avgAccuracy}%`,
							label: t("O'rtacha aniqlik"),
							color: 'blue',
							bg: 'bg-blue-50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/30',
							iconBg: 'bg-blue-100 dark:bg-blue-950/40',
							iconColor: 'text-blue-600 dark:text-blue-400',
							valueColor: 'text-blue-600',
						},
						{
							icon: Flame,
							value: String(
								participants.reduce((max, p) => Math.max(max, p.best_streak || 0), 0),
							),
							label: t('Eng yaxshi seriya'),
							color: 'orange',
							bg: 'bg-orange-50 dark:bg-orange-950/20 border-orange-100 dark:border-orange-900/30',
							iconBg: 'bg-orange-100 dark:bg-orange-950/40',
							iconColor: 'text-orange-600 dark:text-orange-400',
							valueColor: 'text-orange-500',
						},
					].map(
						({ icon: Icon, value, label, bg, iconBg, iconColor, valueColor }) => (
							<div
								key={label}
								className={cn(
									'text-center p-4 rounded-xl border transition-all hover:shadow-sm',
									bg,
								)}
							>
								<div
									className={cn(
										'mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg',
										iconBg,
									)}
								>
									<Icon className={cn('h-4 w-4', iconColor)} />
								</div>
								<p className={cn('text-2xl font-bold tabular-nums', valueColor)}>
									{value}
								</p>
								<p className="text-[11px] text-muted-foreground font-medium mt-0.5">
									{label}
								</p>
							</div>
						),
					)}
				</div>
			</div>
		);
	};

	const renderContent = () => {
		switch (status) {
			case 'WAITING':
				return renderWaitingContent();
			case 'ACTIVE':
			case 'PAUSED':
				return renderActiveContent();
			case 'ENDED':
				return renderEndedContent();
			default:
				return (
					<div className="text-center text-muted-foreground py-12">
						<p>
							{t("Noma'lum holat")}: {status}
						</p>
					</div>
				);
		}
	};

	return <div>{renderContent()}</div>;
};
