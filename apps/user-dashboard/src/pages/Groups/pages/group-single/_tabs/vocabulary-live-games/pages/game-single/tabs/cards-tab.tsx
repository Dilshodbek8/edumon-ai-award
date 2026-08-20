import type { VocabularyLiveGameEntity } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import {
	AlertTriangle,
	BookOpen,
	CheckCircle2,
	Clock,
	Layers,
	Lightbulb,
} from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameAnalytics } from '../hooks/use-game-analytics';

interface Props {
	readonly game: VocabularyLiveGameEntity;
}

export const CardsTab: FC<Props> = ({ game }) => {
	const { t } = useTranslation();
	const status = game.status?.toString() || '';
	const { data: analytics } = useGameAnalytics(game.id, status === 'ENDED');
	const totalCards = Array.isArray(game.card_ids) ? game.card_ids.length : 0;

	if (status === 'WAITING') {
		return (
			<div className="space-y-4">
				<div className="flex items-center gap-2">
					<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-primary/10">
						<Layers className="h-3.5 w-3.5 text-primary" />
					</div>
					<h2 className="font-semibold text-sm">
						{t('Kartochkalar')} ({totalCards})
					</h2>
				</div>
				<div className="rounded-2xl border border-dashed border-border bg-muted/30 py-12 text-center">
					<div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
						<Layers className="h-6 w-6 text-primary/60" />
					</div>
					<p className="text-3xl font-bold text-primary mb-1 tabular-nums">
						{totalCards}
					</p>
					<p className="text-sm text-muted-foreground">{t('ta kartochka tayyor')}</p>
					<p className="text-xs text-muted-foreground/70 mt-3">
						{t("O'yin boshlanganda kartochkalar ko'rsatiladi")}
					</p>
				</div>
			</div>
		);
	}

	if (status === 'ACTIVE' || status === 'PAUSED') {
		const currentCard = (game.current_card_index ?? 0) + 1;
		const progress = Math.round((currentCard / totalCards) * 100);

		const kpiStats = [
			{
				icon: CheckCircle2,
				value: String(currentCard),
				label: t('Tugallandi'),
				bg: 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30',
				iconBg: 'bg-emerald-100 dark:bg-emerald-950/40',
				iconColor: 'text-emerald-600 dark:text-emerald-400',
				valueColor: 'text-emerald-600',
			},
			{
				icon: Layers,
				value: String(totalCards - currentCard),
				label: t('Qolgan'),
				bg: 'bg-blue-50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/30',
				iconBg: 'bg-blue-100 dark:bg-blue-950/40',
				iconColor: 'text-blue-600 dark:text-blue-400',
				valueColor: 'text-blue-600',
			},
			{
				icon: BookOpen,
				value: `${progress}%`,
				label: t('Progress'),
				bg: 'bg-primary/5 border-primary/10',
				iconBg: 'bg-primary/10',
				iconColor: 'text-primary',
				valueColor: 'text-primary',
			},
		];

		return (
			<div className="space-y-5">
				<div className="flex items-center gap-2">
					<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-primary/10">
						<Layers className="h-3.5 w-3.5 text-primary" />
					</div>
					<div>
						<h2 className="font-semibold text-sm">{t('Kartochkalar jarayoni')}</h2>
						<p className="text-xs text-muted-foreground">
							{currentCard} / {totalCards} ({progress}%)
						</p>
					</div>
				</div>

				<div className="grid grid-cols-3 gap-3">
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
								<p className="text-[11px] text-muted-foreground font-medium">{label}</p>
							</div>
						),
					)}
				</div>

				{/* Progress bar */}
				<div className="rounded-2xl border border-border/50 bg-card p-5">
					<div className="flex items-center justify-between text-xs mb-2.5">
						<span className="text-muted-foreground font-medium">
							{t('Umumiy progress')}
						</span>
						<span className="font-semibold tabular-nums">
							{currentCard} / {totalCards}
						</span>
					</div>
					<div className="w-full bg-muted rounded-full h-3 overflow-hidden">
						<div
							className="bg-gradient-to-r from-primary to-primary/80 h-3 rounded-full transition-all duration-500"
							style={{ width: `${progress}%` }}
						/>
					</div>
				</div>
			</div>
		);
	}

	if (status === 'ENDED' && analytics) {
		const hardestCards = analytics.card_analytics
			?.filter((card) => card.accuracy < 0.7)
			?.sort((a, b) => a.accuracy - b.accuracy)
			.slice(0, 5);
		const easiestCards = analytics.card_analytics
			?.filter((card) => card.accuracy >= 0.7)
			?.sort((a, b) => b.accuracy - a.accuracy)
			.slice(0, 5);

		return (
			<div className="space-y-6">
				<div className="flex items-center gap-2">
					<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-primary/10">
						<Layers className="h-3.5 w-3.5 text-primary" />
					</div>
					<div>
						<h2 className="font-semibold text-sm">{t('Kartochkalar analitikasi')}</h2>
						<p className="text-xs text-muted-foreground">
							{t('Eng qiyin va eng oson kartochkalar')}
						</p>
					</div>
				</div>

				{/* Hardest Cards */}
				{hardestCards && hardestCards.length > 0 && (
					<div className="rounded-2xl border border-border/50 bg-card p-5">
						<div className="flex items-center gap-2 mb-4">
							<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-red-100 dark:bg-red-950/40">
								<AlertTriangle className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
							</div>
							<h3 className="font-semibold text-sm">{t('Eng qiyin kartochkalar')}</h3>
						</div>
						<div className="space-y-2">
							{hardestCards.map((card, index) => (
								<div
									key={card.card_id}
									className="flex items-center gap-3 p-3 rounded-xl bg-red-50/50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
								>
									<span className="text-xs font-medium text-muted-foreground w-5 text-center shrink-0">
										{index + 1}
									</span>
									<div className="flex-1 min-w-0">
										<p className="font-semibold text-sm">
											{card.front} → {card.back}
										</p>
										<div className="flex items-center gap-1 mt-0.5">
											<Clock className="h-3 w-3 text-muted-foreground" />
											<span className="text-[11px] text-muted-foreground tabular-nums">
												{(card.avg_response_time / 1000).toFixed(1)}s
											</span>
										</div>
									</div>
									<div className="text-right shrink-0">
										<p className="text-sm font-bold text-red-600 tabular-nums">
											{Math.round(card.accuracy * 100)}%
										</p>
										<p className="text-[11px] text-muted-foreground tabular-nums">
											{card.correct_count}/{card.total_attempts}
										</p>
									</div>
								</div>
							))}
						</div>
						<div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-100 dark:border-amber-900/30 flex items-start gap-2">
							<Lightbulb className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
							<p className="text-xs text-amber-800 dark:text-amber-400">
								{t(
									"Tavsiya: Ushbu so'zlarni qayta ko'rib chiqish uchun yangi uy vazifa yarating",
								)}
							</p>
						</div>
					</div>
				)}

				{/* Easiest Cards */}
				{easiestCards && easiestCards.length > 0 && (
					<div className="rounded-2xl border border-border/50 bg-card p-5">
						<div className="flex items-center gap-2 mb-4">
							<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/40">
								<CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
							</div>
							<h3 className="font-semibold text-sm">{t('Eng oson kartochkalar')}</h3>
						</div>
						<div className="space-y-2">
							{easiestCards.map((card, index) => (
								<div
									key={card.card_id}
									className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors"
								>
									<span className="text-xs font-medium text-muted-foreground w-5 text-center shrink-0">
										{index + 1}
									</span>
									<div className="flex-1 min-w-0">
										<p className="font-semibold text-sm">
											{card.front} → {card.back}
										</p>
										<div className="flex items-center gap-1 mt-0.5">
											<Clock className="h-3 w-3 text-muted-foreground" />
											<span className="text-[11px] text-muted-foreground tabular-nums">
												{(card.avg_response_time / 1000).toFixed(1)}s
											</span>
										</div>
									</div>
									<div className="text-right shrink-0">
										<p className="text-sm font-bold text-emerald-600 tabular-nums">
											{Math.round(card.accuracy * 100)}%
										</p>
										<p className="text-[11px] text-muted-foreground tabular-nums">
											{card.correct_count}/{card.total_attempts}
										</p>
									</div>
								</div>
							))}
						</div>
					</div>
				)}
			</div>
		);
	}

	return null;
};
