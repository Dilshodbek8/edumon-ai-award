import { useVocabularyLiveGameControllerGetGameAnalytics } from '@esm-front/shared';

export const useGameAnalytics = (gameId: string, enabled: boolean = true) => {
	const { data, isLoading, error } =
		useVocabularyLiveGameControllerGetGameAnalytics(gameId, {
			query: {
				enabled: enabled && !!gameId,
			},
		});

	return {
		data,
		isLoading,
		error,
	};
};
