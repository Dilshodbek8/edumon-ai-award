import {
	useAIFunctionControllerGenerateVocabularySuggestions,
	type GenerateVocabularySuggestionsDto,
	type VocabularySuggestionsResponseDto,
	type ConceptSuggestionDto,
} from '@esm-front/shared';
import type { AxiosError } from 'axios';
import { useCallback, useState } from 'react';
import { handleApiError } from '../../utils/handle-api-error';

export type { ConceptSuggestionDto, VocabularySuggestionsResponseDto };

export function useVocabularySuggestions() {
	const [suggestions, setSuggestions] =
		useState<VocabularySuggestionsResponseDto | null>(null);
	const [error, setError] = useState<string | null>(null);

	const mutation = useAIFunctionControllerGenerateVocabularySuggestions();

	const fetchSuggestions = useCallback(
		async (params: GenerateVocabularySuggestionsDto) => {
			setError(null);
			setSuggestions(null);

			try {
				const response = await mutation.mutateAsync({ data: params });
				setSuggestions(response);
				return response;
			} catch (err) {
				// Surface the backend message (e.g. the AI action being turned off, or
				// insufficient credits) as a toast.
				handleApiError(err);
				const data = (err as AxiosError<{ message?: string | string[] }>)?.response
					?.data;
				const backendMessage = Array.isArray(data?.message)
					? data?.message.join(', ')
					: data?.message;
				const message =
					backendMessage ??
					(err instanceof Error ? err.message : 'Failed to fetch suggestions');
				setError(message);
				throw err;
			}
		},
		[mutation],
	);

	const reset = useCallback(() => {
		setSuggestions(null);
		setError(null);
	}, []);

	return {
		suggestions,
		isLoading: mutation.isPending,
		error,
		fetchSuggestions,
		reset,
	};
}
