import {
	CreateVocabularyLiveGameDtoAnswerDirection,
	CreateVocabularyLiveGameDtoCardSource,
	CreateVocabularyLiveGameDtoGameMode,
} from '@esm-front/shared';
import type { TFunction } from 'i18next';
import { z } from 'zod';

export const liveGameFormSchema = (t: TFunction) =>
	z.object({
		game_mode: z.nativeEnum(CreateVocabularyLiveGameDtoGameMode, {
			required_error: t("O'yin turini tanlang"),
		}),
		card_source: z.nativeEnum(CreateVocabularyLiveGameDtoCardSource, {
			required_error: t('Karta manbasini tanlang'),
		}),
		homework_id: z.string().optional(),
		deck_id: z.string().optional(),
		card_ids: z.array(z.string()).optional(),
		selected_deck_ids: z.array(z.string()).optional(),
		time_limit_seconds: z.number().min(10).max(300).default(20),
		team_mode: z.boolean().default(false),
		team_count: z.number().min(2).max(5).optional(),
		max_players: z.number().min(1).max(100).default(50),
		allow_late_join: z.boolean().default(false),
		show_answers: z.boolean().default(true),
		randomize_cards: z.boolean().default(true),
		enable_powerups: z.boolean().default(false),
		coins_for_winner: z.number().min(0).default(100),
		coins_for_second: z.number().min(0).default(50),
		coins_for_third: z.number().min(0).default(30),
		coins_for_participation: z.number().min(0).default(10),
		answer_direction: z
			.nativeEnum(CreateVocabularyLiveGameDtoAnswerDirection)
			.optional(),
	});

export type LiveGameFormSchemaType = z.infer<
	ReturnType<typeof liveGameFormSchema>
>;
