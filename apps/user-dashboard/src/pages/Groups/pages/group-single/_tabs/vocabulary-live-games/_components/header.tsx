import {
	CreateVocabularyLiveGameDtoCardSource,
	CreateVocabularyLiveGameDtoGameMode,
} from '@esm-front/shared';
import { Button, HintCoverInfo } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import { Gamepad2, Plus } from 'lucide-react';
import type { FC } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { LiveGameFormSchemaType } from '../schema';

interface Props {
	readonly total: number;
	readonly setActions: SetPageActions;
}

export const GameHeader: FC<Props> = ({ total, setActions }) => {
	const { t } = useTranslation();
	const { reset } = useFormContext<LiveGameFormSchemaType>();

	function handleCreate() {
		setActions({
			isOpen: true,
			type: 'create',
		});
		reset({
			game_mode: CreateVocabularyLiveGameDtoGameMode.SHOWDOWN,
			card_source: CreateVocabularyLiveGameDtoCardSource.HOMEWORK,
			time_limit_seconds: 20,
			team_mode: false,
			max_players: 50,
			allow_late_join: false,
			show_answers: true,
			randomize_cards: true,
			enable_powerups: false,
			coins_for_winner: 100,
			coins_for_second: 50,
			coins_for_third: 30,
			coins_for_participation: 10,
		});
	}

	return (
		<header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card px-5 py-4 shadow-sm md:flex-nowrap">
			<div className="flex items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-md shadow-primary/30">
					<Gamepad2 className="h-5 w-5 text-primary-foreground" />
				</div>
				<div>
					<div className="flex items-center gap-2">
						<h1 className="text-lg font-semibold tracking-tight md:text-xl">
							{t("Jonli o'yinlar")}
						</h1>
						<HintCoverInfo
							suggestText={t(
								"Bu bo'limda o'qituvchi talabalar uchun jonli interaktiv lug'at o'yinlarini yaratishi mumkin. O'yinlar Kahoot uslubida bo'lib, talabalar PIN kod orqali qo'shiladi va real vaqtda raqobatlashadilar.",
							)}
						/>
					</div>
					<p className="text-xs text-muted-foreground" aria-live="polite">
						{total > 0 ? `${total} ${t("o'yin")}` : t('Mavjud emas')}
					</p>
				</div>
			</div>

			<Button
				aria-label={t("O'yin yaratish")}
				onClick={handleCreate}
				className="gap-2 rounded-xl"
			>
				<Plus className="h-4 w-4" />
				{t("O'yin yaratish")}
			</Button>
		</header>
	);
};
