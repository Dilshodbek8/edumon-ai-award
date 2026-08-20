import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge, Button, cn } from '@esm-front/shared-ui';
import {
	Circle,
	Clock,
	Copy,
	Gamepad2,
	Pause,
	Sparkles,
	Users,
} from 'lucide-react';
import { toast } from 'react-toastify';
import type { VocabularyLiveGameEntity } from '@esm-front/shared';
import { getGameModeLabel } from '../utils';

interface Props {
	readonly game: VocabularyLiveGameEntity;
}

const statusConfig = {
	WAITING: {
		dot: 'fill-amber-400 text-amber-400',
		badge:
			'text-amber-700 bg-amber-100/80 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/40',
		label: 'Kutilmoqda',
		pulse: false,
	},
	ACTIVE: {
		dot: 'fill-emerald-400 text-emerald-400',
		badge:
			'text-emerald-700 bg-emerald-100/80 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/40',
		label: 'Faol',
		pulse: true,
	},
	PAUSED: {
		dot: 'fill-orange-400 text-orange-400',
		badge:
			'text-orange-700 bg-orange-100/80 dark:bg-orange-900/40 dark:text-orange-300 border-orange-200/60 dark:border-orange-800/40',
		label: 'Pauza',
		pulse: false,
	},
	ENDED: {
		dot: 'fill-muted-foreground text-muted-foreground',
		badge: 'text-muted-foreground bg-muted border-border',
		label: 'Tugallangan',
		pulse: false,
	},
} as const;

export const GameHeader: FC<Props> = ({ game }) => {
	const { t } = useTranslation();

	const handleCopyPin = () => {
		navigator.clipboard.writeText(game.pin);
		toast.success(t('PIN nusxalandi: {{pin}}', { pin: game.pin }));
	};

	const status = (game.status?.toString() ||
		'WAITING') as keyof typeof statusConfig;
	const config = statusConfig[status] || statusConfig.WAITING;

	return (
		<div className="flex items-start justify-between gap-4">
			{/* Left: Title + meta */}
			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-3">
					<div className="flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-md shadow-primary/20">
						<Gamepad2 className="h-5 w-5" />
					</div>
					<div className="min-w-0">
						<div className="flex items-center gap-2.5">
							<h1 className="text-lg font-bold truncate leading-tight">
								{getGameModeLabel(game.game_mode, t)}
							</h1>
							<Badge
								variant="outline"
								className={cn('shrink-0 text-[11px] font-medium border', config.badge)}
							>
								{config.pulse ? (
									<Circle className={cn('mr-1 h-1.5 w-1.5 animate-pulse', config.dot)} />
								) : status === 'PAUSED' ? (
									<Pause className="mr-1 h-2.5 w-2.5" />
								) : (
									<Circle className={cn('mr-1 h-1.5 w-1.5', config.dot)} />
								)}
								{t(config.label)}
							</Badge>
						</div>
						<div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
							<span className="flex items-center gap-1">
								<Users className="h-3 w-3" />
								{game.total_participants || 0}/{game.max_players}
							</span>
							<span className="flex items-center gap-1">
								<Clock className="h-3 w-3" />
								{game.time_limit_seconds}s
							</span>
							<span className="flex items-center gap-1">
								<Sparkles className="h-3 w-3" />
								{Array.isArray(game.card_ids) ? game.card_ids.length : 0}{' '}
								{t('kartochka')}
							</span>
						</div>
					</div>
				</div>
			</div>

			{/* Right: PIN */}
			<button
				type="button"
				onClick={handleCopyPin}
				className="group shrink-0 flex items-center gap-2.5 rounded-xl bg-gradient-to-br from-primary/[0.06] to-primary/[0.02] border border-primary/15 hover:border-primary/30 pl-4 pr-3 py-2.5 transition-all hover:shadow-sm cursor-pointer"
			>
				<div className="text-right">
					<div className="text-[10px] font-semibold text-primary/60 uppercase tracking-wider leading-none mb-1.5">
						PIN
					</div>
					<div className="text-xl font-extrabold tracking-[0.2em] tabular-nums leading-none text-foreground">
						{game.pin}
					</div>
				</div>
				<div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/10 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
					<Copy className="h-3.5 w-3.5" />
				</div>
			</button>
		</div>
	);
};
