import type {
	GameParticipantEntity,
	VocabularyLiveGameEntity,
} from '@esm-front/shared';
import {
	Badge,
	cn,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { Coins, Crown, Flame, Users } from 'lucide-react';
import { type FC, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly game: VocabularyLiveGameEntity;
	readonly participants: GameParticipantEntity[];
}

export const ParticipantsTab: FC<Props> = ({ game, participants }) => {
	const { t } = useTranslation();
	const status = game.status?.toString() || '';

	const columns: ExtendedColumnDef<GameParticipantEntity, string[]>[] = useMemo(
		() => [
			{
				cellId: 'rank',
				accessorKey: 'rank',
				header: '#',
				width: 60,
				cell: ({ row }) => {
					const rank = row.original.rank;
					if (!rank) return <span className="text-xs text-muted-foreground">-</span>;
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
			},
			{
				cellId: 'student',
				accessorKey: 'nickname',
				header: t('Talaba'),
				cell: ({ row }) => (
					<div>
						<div className="font-medium text-sm">
							{row.original.nickname || row.original.student_id}
						</div>
						{status !== 'WAITING' && (row.original.best_streak ?? 0) > 0 && (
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
				cellId: 'status',
				accessorKey: 'is_connected',
				header: t('Holat'),
				cell: ({ row }) => {
					if (status === 'WAITING') {
						return row.original.is_connected ? (
							<Badge
								variant="secondary"
								className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-0 text-[11px] font-medium"
							>
								{t('Ulangan')}
							</Badge>
						) : (
							<Badge
								variant="secondary"
								className="bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400 border-0 text-[11px] font-medium"
							>
								{t('Uzildi')}
							</Badge>
						);
					}

					if (!row.original.is_active) {
						return (
							<Badge
								variant="secondary"
								className="bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border-0 text-[11px] font-medium"
							>
								{t('Chiqib ketdi')}
							</Badge>
						);
					}

					if ((row.original.current_streak ?? 0) >= 5) {
						return (
							<Badge
								variant="secondary"
								className="bg-orange-50 text-orange-700 dark:bg-orange-950/30 dark:text-orange-400 border-0 text-[11px] font-medium"
							>
								{t('Faol')}
							</Badge>
						);
					}

					return (
						<Badge
							variant="secondary"
							className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-0 text-[11px] font-medium"
						>
							{t('Faol')}
						</Badge>
					);
				},
				width: 120,
			},
			{
				cellId: 'score',
				accessorKey: 'total_score',
				header: t('Ball'),
				cell: ({ row }) => (
					<span className="font-bold text-sm text-primary tabular-nums">
						{row.original.total_score?.toLocaleString() || 0}
					</span>
				),
				width: 100,
			},
			{
				cellId: 'accuracy',
				accessorKey: 'correct_count',
				header: t('Aniqlik'),
				cell: ({ row }) => {
					const total =
						(row.original.correct_count || 0) + (row.original.incorrect_count || 0);
					const accuracy =
						total > 0
							? Math.round(((row.original.correct_count || 0) / total) * 100)
							: 0;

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
								{row.original.correct_count || 0}/{total}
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
				cellId: 'rewards',
				header: t('Tangalar'),
				cell: ({ row }) => {
					if (status !== 'ENDED')
						return <span className="text-muted-foreground">-</span>;
					const coins = row.original.coins_earned || 0;
					if (coins === 0) return <span className="text-muted-foreground">-</span>;
					return (
						<div className="flex items-center gap-1 text-emerald-600 font-medium text-sm">
							<Coins className="h-3.5 w-3.5" />+{coins}
						</div>
					);
				},
				width: 100,
			},
		],
		[t, status],
	);

	return (
		<div className="space-y-4">
			<div className="flex items-center gap-2">
				<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-primary/10">
					<Users className="h-3.5 w-3.5 text-primary" />
				</div>
				<div>
					<h2 className="font-semibold text-sm">
						{t('Ishtirokchilar')} ({participants.length})
					</h2>
					<p className="text-xs text-muted-foreground">
						{status === 'WAITING' && t("O'yinga qo'shilgan talabalar")}
						{status === 'ACTIVE' && t("Jonli o'yin natijalari")}
						{status === 'PAUSED' && t("Pauza qilingan o'yin")}
						{status === 'ENDED' && t('Yakuniy natijalar')}
					</p>
				</div>
			</div>

			<DataTable
				columns={columns}
				data={participants}
				empty={{
					title: t("Ishtirokchilar yo'q"),
					subtitle: t("Hali hech kim o'yinga qo'shilmagan"),
				}}
			/>
		</div>
	);
};
