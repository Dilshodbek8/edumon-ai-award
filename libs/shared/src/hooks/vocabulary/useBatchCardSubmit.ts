import {
	CreatorType,
	handleApiError,
	useFileControllerDelete,
	useFileControllerUploadFile,
	useMultilingualCardControllerCreateCardWithConcept,
	useVocabularyCardControllerCreate,
	useVocabularyCardControllerLinkCardToDeck,
	type CEFRLevel,
	type LanguageCode,
	type WordType,
} from '@esm-front/shared';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import type { BatchCardFormSchemaType } from '@esm-front/shared/schema';
import { useVocabularyContext } from './vocabulary-context';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

// Helper to upload a file and return its ID
async function uploadFile(
	file: File,
	orgId: string,
	uploadMutation: ReturnType<typeof useFileControllerUploadFile>,
): Promise<string | null> {
	try {
		const result = await uploadMutation.mutateAsync({
			data: { org_id: orgId, file },
		});
		const typedResult = result as unknown as UploadedFileInfoProps;
		return typedResult?.id || null;
	} catch (error) {
		// Upload failed — caller handles via null return
		return null;
	}
}

interface UseBatchCardSubmitOptions {
	jobId?: string | null;
	onJobDelete?: (jobId: string) => void;
}

export function useBatchCardSubmit(options?: UseBatchCardSubmitOptions) {
	const { jobId, onJobDelete } = options || {};
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const { reset } = useFormContext<BatchCardFormSchemaType>();
	const { userData, creatorType, onBatchCreateSuccess } = useVocabularyContext();
	const [isPending, setIsPending] = useState(false);

	const creatorTypeEnum =
		creatorType === 'ADMINISTRATION'
			? CreatorType.ADMINISTRATION
			: CreatorType.CLIENT;

	const createMutation = useMultilingualCardControllerCreateCardWithConcept();
	const createBasicMutation = useVocabularyCardControllerCreate();
	const linkCardToDeckMutation = useVocabularyCardControllerLinkCardToDeck();
	const uploadMutation = useFileControllerUploadFile();
	const deleteMutation = useFileControllerDelete();

	// Track uploaded file IDs for cleanup on cancel
	const uploadedFileIdsRef = useRef<string[]>([]);

	// Cleanup function to delete orphaned files
	const cleanupUploadedFiles = useCallback(async () => {
		const fileIds = uploadedFileIdsRef.current;
		if (fileIds.length === 0) return;

		for (const fileId of fileIds) {
			try {
				await deleteMutation.mutateAsync({ idOrPath: fileId });
			} catch (error) {
				// Non-critical cleanup failure
			}
		}
		uploadedFileIdsRef.current = [];
	}, [deleteMutation]);

	const onSubmit = async (data: BatchCardFormSchemaType) => {
		setIsPending(true);
		let successCount = 0;
		let errorCount = 0;
		uploadedFileIdsRef.current = []; // Reset tracking

		const orgId =
			creatorType === 'ADMINISTRATION'
				? userData?.active_org_id || '1'
				: userData?.active_org_id;

		if (!orgId) {
			toast.error(t("Tashkilot ma'lumotlari topilmadi"));
			setIsPending(false);
			return;
		}

		try {
			// Create cards sequentially to avoid overwhelming the API
			for (const card of data.cards) {
				try {
					// For FULL DB matches, skip file uploads — pass existing references
					const isFullDbMatch = card.is_from_database && card.match_type === 'FULL';

					if (isFullDbMatch && card.source_lexeme_id && card.target_lexeme_id) {
						// FULL DB match: use basic create (upsert) — just add to deck
						await createBasicMutation.mutateAsync({
							data: {
								source_lexeme_id: card.source_lexeme_id,
								target_lexeme_id: card.target_lexeme_id,
								source_language_code: data.source_language_code as LanguageCode,
								target_language_code: data.target_language_code as LanguageCode,
								difficulty_level: 'BEGINNER' as const,
								deck_id: data.deck_id || undefined,
								tags: card.tags && card.tags.length > 0 ? card.tags : [],
								created_by: userData?.id || '',
								creator_type: creatorTypeEnum,
							},
						});
						successCount++;
						continue;
					}

					// Upload files if they are File objects
					let sourceAudioId: string | undefined;
					let targetAudioId: string | undefined;
					let imageId: string | undefined;

					// Upload source audio
					if (card.source_audio instanceof File) {
						sourceAudioId =
							(await uploadFile(card.source_audio, orgId, uploadMutation)) ||
							undefined;
						if (sourceAudioId) uploadedFileIdsRef.current.push(sourceAudioId);
					} else if (typeof card.source_audio === 'string') {
						sourceAudioId = card.source_audio;
					} else if (
						card.source_audio &&
						typeof card.source_audio === 'object' &&
						'id' in card.source_audio
					) {
						sourceAudioId = card.source_audio.id;
					}

					// Upload target audio
					if (card.target_audio instanceof File) {
						targetAudioId =
							(await uploadFile(card.target_audio, orgId, uploadMutation)) ||
							undefined;
						if (targetAudioId) uploadedFileIdsRef.current.push(targetAudioId);
					} else if (typeof card.target_audio === 'string') {
						targetAudioId = card.target_audio;
					} else if (
						card.target_audio &&
						typeof card.target_audio === 'object' &&
						'id' in card.target_audio
					) {
						targetAudioId = card.target_audio.id;
					}

					// Upload image
					if (card.image instanceof File) {
						imageId =
							(await uploadFile(card.image, orgId, uploadMutation)) || undefined;
						if (imageId) uploadedFileIdsRef.current.push(imageId);
					} else if (typeof card.image === 'string') {
						imageId = card.image;
					} else if (
						card.image &&
						typeof card.image === 'object' &&
						'id' in card.image
					) {
						imageId = card.image.id;
					}

					// Extract paired examples
					const examples = card.examples
						?.filter(
							(ex: { source_sentence: string; target_sentence: string }) =>
								ex.source_sentence?.trim() && ex.target_sentence?.trim(),
						)
						.map((ex: { source_sentence: string; target_sentence: string }) => ({
							source_sentence: ex.source_sentence,
							target_sentence: ex.target_sentence,
						}));

					// New or partial cards: full creation with concept
					// concept_id and lexeme IDs are accepted by backend but not in generated types
					await createMutation.mutateAsync({
						data: {
							source_language_code: data.source_language_code as LanguageCode,
							target_language_code: data.target_language_code as LanguageCode,
							source_text: card.source_text,
							target_text: card.target_text,
							target_synonyms:
								card.target_synonyms
									?.map((s) => s?.trim())
									.filter((s): s is string => !!s) ?? undefined,
							source_pronunciation: card.source_pronunciation || undefined,
							target_pronunciation: card.target_pronunciation || undefined,
							word_type: (card.word_type as WordType) || undefined,
							cefr_level: (data.cefr_level as CEFRLevel) || undefined,
							source_definition: card.source_definition || undefined,
							target_definition: card.target_definition || undefined,
							examples: examples && examples.length > 0 ? examples : undefined,
							deck_id: data.deck_id || undefined,
							created_by: userData?.id || '',
							creator_type: creatorTypeEnum,
							source_audio_file_id: sourceAudioId,
							target_audio_file_id: targetAudioId,
							image_id: imageId,
							source_job_id: jobId || undefined,
							source_branch_id: jobId ? userData?.active_branch_id : undefined,
							tags: card.tags && card.tags.length > 0 ? card.tags : undefined,
							...((card.concept_id ||
								card.source_lexeme_id ||
								card.target_lexeme_id) &&
								({
									concept_id: card.concept_id || undefined,
									source_lexeme_id: card.source_lexeme_id || undefined,
									target_lexeme_id: card.target_lexeme_id || undefined,
								} as Record<string, string | undefined>)),
						},
					});
					successCount++;

					// Remove successfully used file IDs from cleanup tracking
					if (sourceAudioId) {
						uploadedFileIdsRef.current = uploadedFileIdsRef.current.filter(
							(id) => id !== sourceAudioId,
						);
					}
					if (targetAudioId) {
						uploadedFileIdsRef.current = uploadedFileIdsRef.current.filter(
							(id) => id !== targetAudioId,
						);
					}
					if (imageId) {
						uploadedFileIdsRef.current = uploadedFileIdsRef.current.filter(
							(id) => id !== imageId,
						);
					}
				} catch (error) {
					errorCount++;
					// Card creation failed — counted in errorCount
				}
			}

			// Invalidate queries to refresh the card list
			queryClient.invalidateQueries({
				queryKey: ['/api/vocabulary/multilingual-cards'],
			});

			if (errorCount === 0) {
				toast.success(
					t("{{count}} ta kartochka muvaffaqiyatli qo'shildi", {
						count: successCount,
					}),
				);
				uploadedFileIdsRef.current = []; // Clear tracking on success

				// Delete the job if it exists (cards were created from a completed job)
				if (jobId && onJobDelete) {
					onJobDelete(jobId);
				}

				reset();
				onBatchCreateSuccess?.();
			} else if (successCount > 0) {
				toast.warning(
					t("{{success}} ta kartochka qo'shildi, {{error}} ta xatolik yuz berdi", {
						success: successCount,
						error: errorCount,
					}),
				);
				// Clean up files from failed cards
				await cleanupUploadedFiles();
			} else {
				toast.error(t("Kartochkalarni qo'shishda xatolik yuz berdi"));
				// Clean up all uploaded files on total failure
				await cleanupUploadedFiles();
			}
		} catch (error) {
			handleApiError(error);
			// Clean up uploaded files on error
			await cleanupUploadedFiles();
		} finally {
			setIsPending(false);
		}
	};

	return {
		onSubmit,
		isPending:
			isPending ||
			uploadMutation.isPending ||
			createMutation.isPending ||
			createBasicMutation.isPending,
		cleanupUploadedFiles,
	};
}
