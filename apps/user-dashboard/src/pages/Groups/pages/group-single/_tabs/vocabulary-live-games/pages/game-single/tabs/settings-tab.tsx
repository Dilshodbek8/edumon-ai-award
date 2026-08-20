import type { VocabularyLiveGameEntity } from '@esm-front/shared';
import { Badge, cn } from '@esm-front/shared-ui';
import {
	Check,
	Clock,
	Coins,
	Crown,
	Layers,
	Medal,
	Settings,
	Trophy,
	Users,
	X,
	Zap,
} from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { getGameModeLabel } from '../utils';

interface Props {
	readonly game: VocabularyLiveGameEntity;
}

const ToggleIndicator: FC<{ enabled: boolean; label: string }> = ({
	enabled,
	label,
}) => (
	<div className="flex items-center justify-between py-2.5">
		<span className="text-sm">{label}</span>
		{enabled ? (
			<div className="flex items-center gap-1.5 text-emerald-600">
				<div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/30 flex items-center justify-center">
					<Check className="h-3 w-3" />
				</div>
				<span className="text-xs font-medium">On</span>
			</div>
		) : (
			<div className="flex items-center gap-1.5 text-muted-foreground">
				<div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center">
					<X className="h-3 w-3" />
				</div>
				<span className="text-xs font-medium">Off</span>
			</div>
		)}
	</div>
);

export const SettingsTab: FC<Props> = ({ game }) => {
	const { t } = useTranslation();
	const status = game.status?.toString() || '';
	const totalCards = Array.isArray(game.card_ids) ? game.card_ids.length : 0;

	return (
		<div className="space-y-6">
			<div className="flex items-center gap-2">
				<div className="flex items-center justify-center h-7 w-7 rounded-lg bg-muted">
					<Settings className="h-3.5 w-3.5 text-muted-foreground" />
				</div>
				<div>
					<h2 className="font-semibold text-sm">{t("O'yin sozlamalari")}</h2>
					<p className="text-xs text-muted-foreground">
						{status !== 'WAITING'
							? t("Faqat ko'rish rejimi")
							: t("O'yin konfiguratsiyasi")}
					</p>
				</div>
			</div>

			{/* Game Configuration */}
			<div className="rounded-2xl border border-border/50 bg-card p-5">
				<h3 className="font-semibold text-sm mb-4">{t('Asosiy sozlamalar')}</h3>
				<div className="space-y-0 divide-y divide-border/50">
					<div className="flex items-center justify-between py-2.5">
						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Layers className="h-3.5 w-3.5" />
							{t("O'yin turi")}
						</div>
						<Badge variant="secondary" className="font-medium">
							{getGameModeLabel(game.game_mode, t)}
						</Badge>
					</div>
					<div className="flex items-center justify-between py-2.5">
						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Layers className="h-3.5 w-3.5" />
							{t('Kartochkalar soni')}
						</div>
						<span className="text-sm font-semibold tabular-nums">{totalCards}</span>
					</div>
					<div className="flex items-center justify-between py-2.5">
						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Clock className="h-3.5 w-3.5" />
							{t('Har bir savol uchun vaqt')}
						</div>
						<span className="text-sm font-semibold tabular-nums">
							{game.time_limit_seconds}s
						</span>
					</div>
					<div className="flex items-center justify-between py-2.5">
						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Users className="h-3.5 w-3.5" />
							{t('Maksimal ishtirokchilar')}
						</div>
						<span className="text-sm font-semibold tabular-nums">
							{game.max_players}
						</span>
					</div>
					{game.team_mode && (
						<div className="flex items-center justify-between py-2.5">
							<div className="flex items-center gap-2 text-sm text-muted-foreground">
								<Users className="h-3.5 w-3.5" />
								{t('Jamolar soni')}
							</div>
							<span className="text-sm font-semibold tabular-nums">
								{game.team_count}
							</span>
						</div>
					)}
				</div>
			</div>

			{/* Features */}
			<div className="rounded-2xl border border-border/50 bg-card p-5">
				<h3 className="font-semibold text-sm mb-3">{t('Xususiyatlar')}</h3>
				<div className="space-y-0 divide-y divide-border/50">
					<ToggleIndicator
						enabled={game.team_mode ?? false}
						label={t('Jamoa rejimi')}
					/>
					<ToggleIndicator
						enabled={game.show_answers ?? false}
						label={t("To'g'ri javoblarni ko'rsatish")}
					/>
					<ToggleIndicator
						enabled={game.randomize_cards ?? false}
						label={t('Kartochkalarni aralashtirish')}
					/>
					<ToggleIndicator
						enabled={game.allow_late_join ?? false}
						label={t("Kech qo'shilishga ruxsat")}
					/>
					<ToggleIndicator
						enabled={game.enable_powerups ?? false}
						label={t('Quvvat-kuchlar')}
					/>
				</div>
			</div>

			{/* Rewards */}
			<div className="rounded-2xl border border-border/50 bg-card p-5">
				<h3 className="font-semibold text-sm mb-4">{t('Mukofotlar')}</h3>
				<div className="grid grid-cols-2 gap-3">
					{[
						{
							rank: 1,
							coins: game.coins_for_winner,
							label: t("1-o'rin"),
							gradient: 'from-amber-400 to-yellow-500',
							bg: 'bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/30',
							Icon: Crown,
						},
						{
							rank: 2,
							coins: game.coins_for_second,
							label: t("2-o'rin"),
							gradient: 'from-slate-400 to-slate-500',
							bg: 'bg-muted/50 border-border/50',
							Icon: Medal,
						},
						{
							rank: 3,
							coins: game.coins_for_third,
							label: t("3-o'rin"),
							gradient: 'from-orange-400 to-amber-500',
							bg: 'bg-orange-50 dark:bg-orange-950/20 border-orange-100 dark:border-orange-900/30',
							Icon: Trophy,
						},
						{
							rank: 4,
							coins: game.coins_for_participation,
							label: t('Ishtirok'),
							gradient: 'from-blue-400 to-indigo-500',
							bg: 'bg-blue-50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/30',
							Icon: Zap,
						},
					].map(({ rank, coins, label, gradient, bg, Icon }) => (
						<div
							key={rank}
							className={cn(
								'flex items-center gap-3 p-3.5 rounded-xl border transition-all hover:shadow-sm',
								bg,
							)}
						>
							<div
								className={cn(
									'flex items-center justify-center w-8 h-8 rounded-lg text-white shrink-0 bg-gradient-to-br shadow-sm',
									gradient,
								)}
							>
								<Icon className="h-4 w-4" />
							</div>
							<div className="flex-1 min-w-0">
								<p className="text-xs text-muted-foreground">{label}</p>
								<div className="flex items-center gap-1">
									<Coins className="h-3.5 w-3.5 text-amber-600" />
									<span className="font-bold text-sm tabular-nums">{coins}</span>
								</div>
							</div>
						</div>
					))}
				</div>
			</div>
		</div>
	);
};
