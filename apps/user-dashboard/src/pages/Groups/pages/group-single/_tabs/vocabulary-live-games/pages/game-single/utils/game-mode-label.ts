import { GameMode } from '@esm-front/shared';
import type { TFunction } from 'i18next';

export const getGameModeLabel = (
	mode: string | undefined,
	t?: TFunction,
	translated = true,
): string => {
	const modeStr = mode?.toString() || '';

	if (!translated || !t) {
		// Return English labels
		switch (modeStr) {
			case GameMode.SHOWDOWN:
				return 'Showdown';
			case GameMode.STREAK_FEVER:
				return 'Streak Fever';
			case GameMode.RELAY:
				return 'Team Relay';
			case GameMode.JEOPARDY:
				return 'Jeopardy';
			case GameMode.HOT_POTATO:
				return 'Hot Potato';
			case GameMode.BINGO:
				return 'Bingo';
			default:
				return modeStr || 'Unknown';
		}
	}

	// Return translated labels
	switch (modeStr) {
		case GameMode.SHOWDOWN:
			return t('Showdown (Kahoot uslubi)');
		case GameMode.STREAK_FEVER:
			return t("Streak Fever (so'z yozish)");
		case GameMode.RELAY:
			return t('Jamoa musobaqa');
		case GameMode.JEOPARDY:
			return t('Jeopardy');
		case GameMode.HOT_POTATO:
			return t('Issiq kartoshka');
		case GameMode.BINGO:
			return t('Bingo');
		default:
			return modeStr || t("Noma'lum");
	}
};
