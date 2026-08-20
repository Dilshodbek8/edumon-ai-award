import { useVocabularyLiveGameControllerGetGameDetails } from '@esm-front/shared';

export const useGameData = (gameId: string) => {
	return useVocabularyLiveGameControllerGetGameDetails(gameId, {
		query: {
			enabled: !!gameId,
		},
	});
};
