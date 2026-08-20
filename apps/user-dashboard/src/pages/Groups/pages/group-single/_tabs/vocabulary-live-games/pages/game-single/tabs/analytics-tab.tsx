import type { VocabularyLiveGameEntity } from '@esm-front/shared';
import { DataTable, cn, type ExtendedColumnDef } from '@esm-front/shared-ui';
import {
	AlertTriangle,
	BarChart3,
	BookOpen,
	CheckCircle2,
	Clock,
	Coins,
	Crown,
	Flame,
	GraduationCap,
	Target,
	Trophy,
	Users,
	Zap,
} from 'lucide-react';
import { type FC, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameAnalytics } from '../hooks/use-game-analytics';

interface ParticipantAnalytics {
	id: string;
	student_id: string;
	nickname?: string;
	total_score?: number;
	correct_count?: number;
	incorrect_count?: number;
	accuracy?: number;
	current_streak?: number;
	best_streak?: number;
	average_response_time_ms?: number;
}

interface Props {
	readonly gameId: string;
	readonly game: VocabularyLiveGameEntity;
}

export const AnalyticsTab: FC<Props> = ({ gameId, game }) => {
	const { t } = useTranslation();
	const status = game.status?.toString() || '';
	const { data: analytics, isLoading } = useGameAnalytics(
		gameId,
		status === 'ENDED',
	);

	const leaderboardColumns: ExtendedColumnDef<ParticipantAnalytics, string[]>[] =
		useMemo(
			() => [
				{
					cellId: 'rank',
					header: '#',
					cell: ({ row }) => {
						const sortedParticipants = [...(analytics?.participants || [])].sort(
							(a, b) => (b.total_score || 0) - (a.total_score || 0),
						);
						const rank =
							sortedParticipants.findIndex((p) => p.id === row.original.id) + 1;

						return (
							<div
								className={cn(
									'flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold text-white',
									rank === 1 && 'bg-gradient-to-br from-amber-400 to-yellow-500',
									rank === 2 && 'bg-gradient-to-br from-slate-400 to-slate-500',
									rank === 3 && 'bg-gradient-to-br from-orange-400 to-amber-500',
									rank > 3 && 'bg-slate-300 dark:bg-slate-600',
								)}
							>
								{rank === 1 ? <Crown className="h-3.5 w-3.5" /> : rank}
							</div>
						);
					},
					width: 60,
				},
				{
					cellId: 'student',
					accessorKey: 'nickname',
					header: t('Talaba'),
					cell: ({ row }) => (
						<div>
							<div className="font-medium text-sm">{row.original.nickname}</div>
							{(row.original.best_streak || 0) > 0 && (
								<div className="flex items-center gap-1 text-[11px] text-orange-500 mt-0.5">
									<Flame className="h-3 w-3" />
									{t('Seriya')}: {row.original.best_streak}
								</div>
							)}
						</div>
					),
					width: 200,
				},
				{
					cellId: 'score',
					accessorKey: 'total_score',
					header: t('Ball'),
					cell: ({ row }) => (
						<span className="font-bold text-sm text-primary tabular-nums">
							{(row.original.total_score || 0).toLocaleString()}
						</span>
					),
					width: 100,
				},
				{
					cellId: 'accuracy',
					accessorKey: 'accuracy',
					header: t('Aniqlik'),
					cell: ({ row }) => {
						const accuracy = Math.round((row.original.accuracy || 0) * 100);
						return (
							<div>
								<span
									className={cn(
										'font-semibold text-sm',
										accuracy >= 80
											? 'text-emerald-600'
											: accuracy >= 60
												? 'text-blue-600'
												: accuracy >= 40
													? 'text-orange-600'
													: 'text-red-600',
									)}
								>
									{accuracy}%
								</span>
								<div className="text-[11px] text-muted-foreground">
									{row.original.correct_count || 0}/
									{(row.original.correct_count || 0) +
										(row.original.incorrect_count || 0)}
								</div>
							</div>
						);
					},
					width: 100,
				},
				{
					cellId: 'streak',
					accessorKey: 'current_streak',
					header: t('Seriya'),
					cell: ({ row }) => {
						const streak = row.original.current_streak || 0;
						if (streak === 0) return <span className="text-muted-foreground">-</span>;
						return (
							<div className="flex items-center gap-1">
								{streak >= 5 && <Flame className="h-3.5 w-3.5 text-orange-500" />}
								<span className="font-medium text-sm">{streak}</span>
							</div>
						);
					},
					width: 80,
				},
				{
					cellId: 'avgTime',
					accessorKey: 'average_response_time_ms',
					header: t("O'rtacha vaqt"),
					cell: ({ row }) => {
						const avgTime = row.original.average_response_time_ms;
						if (!avgTime) return <span className="text-muted-foreground">-</span>;
						return (
							<span className="text-sm tabular-nums">
								{(avgTime / 1000).toFixed(1)}s
							</span>
						);
					},
					width: 120,
				},
				{
					cellId: 'coins',
					header: t('Mukofot'),
					cell: ({ row }) => {
						const sortedParticipants = [...(analytics?.participants || [])].sort(
							(a, b) => (b.total_score || 0) - (a.total_score || 0),
						);
						const rank =
							sortedParticipants.findIndex((p) => p.id === row.original.id) + 1;

						const coins =
							rank === 1
								? game.coins_for_winner
								: rank === 2
									? game.coins_for_second
									: rank === 3
										? game.coins_for_third
										: game.coins_for_participation;

						if (!coins || coins === 0)
							return <span className="text-muted-foreground">-</span>;

						return (
							<div className="flex items-center gap-1 text-emerald-600 font-medium text-sm">
								<Coins className="h-3.5 w-3.5" />+{coins}
							</div>
						);
					},
					width: 100,
				},
			],
			[t, analytics, game],
		);

	if (status === 'WAITING') {
		return (
			<div className="flex items-center justify-center py-16">
				<div className="text-center">
					<div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
						<BarChart3 className="h-6 w-6 text-muted-foreground/60" />
					</div>
					<p className="text-sm font-medium text-muted-foreground">
						{t("O'yin boshlanmagan")}
					</p>
					<p className="text-xs text-muted-foreground/70 mt-1">
						{t("Analitika o'yin tugagandan keyin ko'rinadi")}
					</p>
				</div>
			</div>
		);
	}

	if (isLoading) {
		return (
			<div className="flex items-center justify-center py-16">
				<p className="text-sm text-muted-foreground">{t('Yuklanmoqda...')}</p>
			</div>
		);
	}

	if (!analytics) {
		return (
			<div className="flex items-center justify-center py-16">
				<div className="text-center">
					<div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
						<BarChart3 className="h-6 w-6 text-muted-foreground/60" />
					</div>
					<p className="text-sm font-medium text-muted-foreground">
						{t('Analitika hali tayyor emas')}
					</p>
					<p className="text-xs text-muted-foreground/70 mt-1">
						{t("Batafsil analitika o'yinni tugatsangiz avtomatik ko'rinadi")}
					</p>
				</div>
			</div>
		);
	}

	const { summary } = analytics;

	const topPerformer = analytics.participants?.reduce((prev, current) =>
		(current.accuracy || 0) > (prev.accuracy || 0) ? current : prev,
	);

	const strugglingStudent = analytics.participants?.reduce((prev, current) =>
		(current.accuracy || 0) < (prev.accuracy || 0) ? current : prev,
	);

	const kpiStats = [
		{
			icon: Zap,
			value: summary.average_score?.toLocaleString() || '0',
			label: t("O'rtacha ball"),
			bg: 'bg-primary/5 border-primary/10',
			iconBg: 'bg-primary/10',
			iconColor: 'text-primary',
			valueColor: 'text-primary',
		},
		{
			icon: Target,
			value: `${Math.round((summary.average_accuracy || 0) * 100)}%`,
			label: t("O'rtacha aniqlik"),
			bg: 'bg-blue-50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/30',
			iconBg: 'bg-blue-100 dark:bg-blue-950/40',
			iconColor: 'text-blue-600 dark:text-blue-400',
			valueColor: 'text-blue-600',
		},
		{
			icon: Clock,
			value: summary.average_time_per_card
				? `${(summary.average_time_per_card / 1000).toFixed(1)}s`
				: '0s',
			label: t("O'rtacha vaqt"),
			bg: 'bg-violet-50 dark:bg-violet-950/20 border-violet-100 dark:border-violet-900/30',
			iconBg: 'bg-violet-100 dark:bg-violet-950/40',
			iconColor: 'text-violet-600 dark:text-violet-400',
			valueColor: 'text-violet-600',
		},
		{
			icon: Users,
			value: String(summary.total_participants || 0),
			label: t('Ishtirokchilar'),
			bg: 'bg-muted/50 border-border/50',
			iconBg: 'bg-muted',
			iconColor: 'text-muted-foreground',
			valueColor: 'text-foreground',
		},
	];

	return (
		<div className="space-y-6">
			{/* Summary stats */}
			<div className="grid grid-cols-2 md:grid-cols-4 gap-3">
				{kpiStats.map(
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

			{/* Insights */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
				<div className="rounded-2xl border border-border/50 bg-card p-5">
					<div className="flex items-center gap-2 mb-4">
						<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-primary/10">
							<GraduationCap className="h-3.5 w-3.5 text-primary" />
						</div>
						<h3 className="font-semibold text-sm">{t('Talaba statistikasi')}</h3>
					</div>
					<div className="space-y-3">
						{topPerformer && (
							<div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
								<div className="flex items-center gap-2 mb-1">
									<CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
									<span className="text-xs text-muted-foreground font-medium">
										{t('Eng yaxshi natija')}
									</span>
								</div>
								<p className="font-semibold text-sm">{topPerformer.nickname}</p>
								<p className="text-xs text-emerald-600 mt-0.5">
									{Math.round((topPerformer.accuracy || 0) * 100)}% {t('aniqlik')}
								</p>
							</div>
						)}
						{strugglingStudent && (
							<div className="p-3.5 bg-orange-50 dark:bg-orange-950/20 rounded-xl border border-orange-100 dark:border-orange-900/30">
								<div className="flex items-center gap-2 mb-1">
									<AlertTriangle className="h-3.5 w-3.5 text-orange-500" />
									<span className="text-xs text-muted-foreground font-medium">
										{t('Yordamga muhtoj')}
									</span>
								</div>
								<p className="font-semibold text-sm">{strugglingStudent.nickname}</p>
								<p className="text-xs text-orange-600 mt-0.5">
									{Math.round((strugglingStudent.accuracy || 0) * 100)}% {t('aniqlik')} ·{' '}
									{t('Kuzatish tavsiya etiladi')}
								</p>
							</div>
						)}
					</div>
				</div>

				<div className="rounded-2xl border border-border/50 bg-card p-5">
					<div className="flex items-center gap-2 mb-4">
						<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-blue-100 dark:bg-blue-950/40">
							<BookOpen className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
						</div>
						<h3 className="font-semibold text-sm">{t("Lug'at statistikasi")}</h3>
					</div>
					<div className="space-y-3">
						{summary.hardest_card && (
							<div className="p-3.5 bg-red-50 dark:bg-red-950/20 rounded-xl border border-red-100 dark:border-red-900/30">
								<span className="text-xs text-muted-foreground font-medium">
									{t("Eng qiyin so'z")}
								</span>
								<p className="font-semibold text-sm mt-1">
									{summary.hardest_card.front} → {summary.hardest_card.back}
								</p>
								<p className="text-xs text-red-600 mt-0.5">
									{Math.round((summary.hardest_card.accuracy || 0) * 100)}%{' '}
									{t('aniqlik')}
								</p>
							</div>
						)}
						{summary.easiest_card && (
							<div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
								<span className="text-xs text-muted-foreground font-medium">
									{t("Eng oson so'z")}
								</span>
								<p className="font-semibold text-sm mt-1">
									{summary.easiest_card.front} → {summary.easiest_card.back}
								</p>
								<p className="text-xs text-emerald-600 mt-0.5">
									{Math.round((summary.easiest_card.accuracy || 0) * 100)}%{' '}
									{t('aniqlik')}
								</p>
							</div>
						)}
						<div className="p-3.5 bg-blue-50 dark:bg-blue-950/20 rounded-xl border border-blue-100 dark:border-blue-900/30">
							<span className="text-xs text-muted-foreground font-medium">
								{t('Umumiy kartochkalar')}
							</span>
							<p className="font-semibold text-sm mt-1">
								{summary.total_cards || 0} {t("ta so'z")}
							</p>
							<p className="text-xs text-blue-600 mt-0.5">
								{t("O'rtacha vaqt")}:{' '}
								{summary.average_time_per_card
									? (summary.average_time_per_card / 1000).toFixed(1)
									: 0}
								s / {t("so'z")}
							</p>
						</div>
					</div>
				</div>
			</div>

			{/* Engagement */}
			<div className="rounded-2xl border border-border/50 bg-card p-5">
				<div className="flex items-center gap-2 mb-4">
					<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-muted">
						<BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
					</div>
					<h3 className="font-semibold text-sm">{t("Faollik ko'rsatkichlari")}</h3>
				</div>
				<div className="grid grid-cols-1 md:grid-cols-3 gap-3">
					<div className="p-4 rounded-xl bg-muted/50 border border-border/30">
						<p className="text-xs text-muted-foreground font-medium mb-1">
							{t('Ishtirok darajasi')}
						</p>
						<p className="text-xl font-bold text-foreground tabular-nums">
							{summary.total_participants || 0} / {game.max_players}
						</p>
						<p className="text-xs text-muted-foreground mt-0.5">
							{Math.round(
								((summary.total_participants || 0) / (game.max_players ?? 0)) * 100,
							)}
							% {t("to'ldirilgan")}
						</p>
					</div>
					<div className="p-4 rounded-xl bg-muted/50 border border-border/30">
						<p className="text-xs text-muted-foreground font-medium mb-1">
							{t("O'rtacha faollik")}
						</p>
						<p className="text-xl font-bold text-foreground">
							{Math.round((summary.average_accuracy || 0) * 100) > 70
								? t('Yuqori')
								: t("O'rtacha")}
						</p>
						<p className="text-xs text-muted-foreground mt-0.5">
							{Math.round((summary.average_accuracy || 0) * 100)}%{' '}
							{t('aniqlik asosida')}
						</p>
					</div>
					<div className="p-4 rounded-xl bg-muted/50 border border-border/30">
						<p className="text-xs text-muted-foreground font-medium mb-1">
							{t('Tugallanish darajasi')}
						</p>
						<p className="text-xl font-bold text-foreground">100%</p>
						<p className="text-xs text-muted-foreground mt-0.5">
							{t("Barcha talabalar o'yinni tugalladi")}
						</p>
					</div>
				</div>
			</div>

			{/* Full Leaderboard */}
			{analytics.participants && analytics.participants.length > 0 && (
				<div>
					<div className="flex items-center gap-2 mb-3">
						<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-amber-100 dark:bg-amber-950/40">
							<Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
						</div>
						<h3 className="font-semibold text-sm">{t('Talabalar reytingi')}</h3>
					</div>
					<DataTable
						columns={leaderboardColumns}
						data={[...analytics.participants].sort(
							(a, b) => (b.total_score || 0) - (a.total_score || 0),
						)}
						empty={{
							title: t("Ma'lumot yo'q"),
							subtitle: t('Hech qanday ishtirokchi topilmadi'),
						}}
					/>
				</div>
			)}
		</div>
	);
};
