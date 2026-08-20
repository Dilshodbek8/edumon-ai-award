import {
	aIFunctionControllerGetVocabularyGenerationJob,
	useAIFunctionControllerStartSelectiveVocabularyGeneration,
	type SelectiveVocabularyGenerationDto,
	type VocabularyGenerationJobResponseDtoStatus,
	type GeneratedVocabularyCardDto,
	type VocabularyGenerationUsageDto,
} from '@esm-front/shared';
import type { AxiosError } from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { handleApiError } from '../../utils/handle-api-error';
import { getEnvironmentVariable } from '../../utils/utilities';
import { streamSse } from '../../utils/sse-stream';

interface JobUpdatePayload {
	job_id: string;
	status: VocabularyGenerationJobResponseDtoStatus;
	progress: number;
	cards: GeneratedVocabularyCardDto[];
	usage?: VocabularyGenerationUsageDto;
	error_message?: string;
}

interface UseVocabularyGenerationOptions {
	branchId: string;
	userId: string;
	onCardGenerated?: (card: GeneratedVocabularyCardDto, index: number) => void;
	onCompleted?: (cards: GeneratedVocabularyCardDto[]) => void;
	onError?: (error: string) => void;
	onJobLoaded?: (job: {
		sourceLanguageCode: string;
		targetLanguageCode: string;
		topic: string;
		cefrLevel?: string;
		deckId?: string;
	}) => void;
}

export function useVocabularyGeneration({
	branchId,
	userId,
	onCardGenerated,
	onCompleted,
	onError,
	onJobLoaded,
}: UseVocabularyGenerationOptions) {
	const [jobId, setJobId] = useState<string | null>(null);
	const [status, setStatus] =
		useState<VocabularyGenerationJobResponseDtoStatus | null>(null);
	const [progress, setProgress] = useState(0);
	const [cards, setCards] = useState<GeneratedVocabularyCardDto[]>([]);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [isGenerating, setIsGenerating] = useState(false);
	const [isLoadingJob, setIsLoadingJob] = useState(false);

	const callbacksRef = useRef({
		onCardGenerated,
		onCompleted,
		onError,
		onJobLoaded,
	});
	const previousCardsLengthRef = useRef(0);

	useEffect(() => {
		callbacksRef.current = { onCardGenerated, onCompleted, onError, onJobLoaded };
	}, [onCardGenerated, onCompleted, onError, onJobLoaded]);

	const selectiveMutation =
		useAIFunctionControllerStartSelectiveVocabularyGeneration();

	// SSE subscription effect (replaces the Socket.io job:subscribe/listen).
	useEffect(() => {
		if (!jobId) return;
		const currentJobId = jobId;

		const handleJobUpdate = (payload: JobUpdatePayload) => {
			if (payload.job_id && payload.job_id !== currentJobId) return;

			setStatus(payload.status);
			setProgress(payload.progress);
			setErrorMessage(payload.error_message || null);

			if (payload.cards && payload.cards.length > 0) {
				// Always update cards state to get latest data (including file info)
				setCards(payload.cards);

				// Only call onCardGenerated for truly new cards
				if (payload.cards.length > previousCardsLengthRef.current) {
					const newCards = payload.cards.slice(previousCardsLengthRef.current);
					newCards.forEach((card, idx) => {
						const globalIndex = previousCardsLengthRef.current + idx;
						callbacksRef.current.onCardGenerated?.(card, globalIndex);
					});
					previousCardsLengthRef.current = payload.cards.length;
				}
			}

			if (payload.status === 'COMPLETED') {
				setIsGenerating(false);
				// Pass the latest cards with file info to onCompleted
				callbacksRef.current.onCompleted?.(payload.cards);
			}

			if (payload.status === 'FAILED') {
				setIsGenerating(false);
				callbacksRef.current.onError?.(
					payload.error_message || 'Generation failed',
				);
			}
		};

		// fetch-based reader so the Authorization header rides along
		// (native EventSource can't set headers).
		const token = localStorage.getItem('token');
		const url = `${getEnvironmentVariable('BASE_URL')}/api/ai-function/vocabulary-generation-job/${currentJobId}/stream`;

		const abort = streamSse<JobUpdatePayload>(url, token, {
			onMessage: handleJobUpdate,
			onError: (error) => {
				// Stream dropped (network/proxy). The job keeps running server-side;
				// re-mounting or a manual refresh re-hydrates via loadJob (REST).
				console.warn('Vocabulary generation SSE stream error', error);
			},
		});

		return () => abort();
	}, [jobId]);

	// Load a specific job by ID (called when user selects from job list)
	const loadJob = useCallback(
		async (loadJobId: string) => {
			// Reset state
			previousCardsLengthRef.current = 0;
			setIsLoadingJob(true);
			setErrorMessage(null);
			setCards([]);

			try {
				// Fetch the job data by job_id
				const job = await aIFunctionControllerGetVocabularyGenerationJob({
					branch_id: branchId,
					user_id: userId,
					job_id: loadJobId,
				});

				if (job?.job_id) {
					setJobId(job.job_id);
					setStatus(job.status);
					setProgress(job.progress);
					setCards(job.cards || []);
					setErrorMessage(job.error_message || null);

					// Notify about loaded job with config from job response
					callbacksRef.current.onJobLoaded?.({
						sourceLanguageCode: job.source_language_code || '',
						targetLanguageCode: job.target_language_code || '',
						topic: job.topic || '',
						cefrLevel: job.cefr_level,
						deckId: job.deck_id,
					});

					if (job.status !== 'COMPLETED' && job.status !== 'FAILED') {
						setIsGenerating(true);
					} else {
						setIsGenerating(false);
					}

					if (job.cards && job.cards.length > 0) {
						previousCardsLengthRef.current = job.cards.length;
						job.cards.forEach((card: GeneratedVocabularyCardDto, index: number) => {
							callbacksRef.current.onCardGenerated?.(card, index);
						});
					}

					if (job.status === 'COMPLETED' && job.cards) {
						callbacksRef.current.onCompleted?.(job.cards);
					}

					if (job.status === 'FAILED' && job.error_message) {
						callbacksRef.current.onError?.(job.error_message);
					}
				}
			} catch (error) {
				const message =
					error instanceof Error ? error.message : 'Failed to load job';
				setErrorMessage(message);
				callbacksRef.current.onError?.(message);
			} finally {
				setIsLoadingJob(false);
			}
		},
		[branchId, userId],
	);

	const startSelectiveGeneration = useCallback(
		async (params: SelectiveVocabularyGenerationDto) => {
			setErrorMessage(null);
			setCards([]);
			setProgress(0);
			previousCardsLengthRef.current = 0;

			try {
				setIsGenerating(true);
				const response = await selectiveMutation.mutateAsync({
					data: params,
				});

				setJobId(response.job_id);
				setStatus(response.status);

				return response;
			} catch (error) {
				setIsGenerating(false);
				// Surface the backend message (e.g. the AI action being turned off, or
				// insufficient credits) as a toast, not the generic Axios status text.
				handleApiError(error);
				const data = (error as AxiosError<{ message?: string | string[] }>)
					?.response?.data;
				const backendMessage = Array.isArray(data?.message)
					? data?.message.join(', ')
					: data?.message;
				const message =
					backendMessage ??
					(error instanceof Error
						? error.message
						: 'Failed to start selective generation');
				setErrorMessage(message);
				callbacksRef.current.onError?.(message);
				throw error;
			}
		},
		[selectiveMutation],
	);

	const resetGeneration = useCallback(() => {
		setJobId(null);
		setStatus(null);
		setProgress(0);
		setCards([]);
		setErrorMessage(null);
		setIsGenerating(false);
		previousCardsLengthRef.current = 0;
	}, []);

	return {
		jobId,
		status,
		progress,
		cards,
		errorMessage,
		isGenerating,
		isLoadingJob,

		isCompleted: status === 'COMPLETED',
		isFailed: status === 'FAILED',
		canSave: status === 'COMPLETED' && cards.length > 0,

		startSelectiveGeneration,
		resetGeneration,
		loadJob,

		isStarting: selectiveMutation.isPending,
	};
}
