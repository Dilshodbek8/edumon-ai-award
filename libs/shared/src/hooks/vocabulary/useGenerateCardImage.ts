import { useMutation } from '@tanstack/react-query';
import type { FileDto } from '@esm-front/shared';
import { customFetcherEsm } from '../../utils/custom-fetcher-esm';

// NOTE: hand-written request — the backend endpoint
// POST /api/ai-function/generate-card-image is not in the generated hooks yet.
// After running `yarn orval:generate` against the updated backend, this can be
// swapped for `useAIFunctionControllerGenerateCardImage`.
interface GenerateCardImagePayload {
	/** Required unless creator_type is ADMINISTRATION (admins are credit-exempt). */
	organization_id?: string;
	creator_type?: 'CLIENT' | 'ADMINISTRATION';
	source_text: string;
	target_text: string;
	user_id?: string;
}

interface GenerateCardImageResult {
	image: FileDto;
	credits_used: number;
}

const generateCardImage = (data: GenerateCardImagePayload) =>
	customFetcherEsm<GenerateCardImageResult>({
		url: '/api/ai-function/generate-card-image',
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		data,
	});

/**
 * (Re)generate the AI illustration for a single vocabulary card. The backend
 * validates the organization's AI credits before generating and charges the
 * same per-image cost as the bulk generation flow.
 */
export function useGenerateCardImage() {
	return useMutation({
		mutationFn: generateCardImage,
	});
}
