import {
	type CEFRLevel,
	handleApiError,
	type LanguageCode,
	type MultilingualCardResponseDto,
	useFileControllerDelete,
	useFileControllerUploadFile,
	useMultilingualCardControllerCreateCardWithConcept,
	useMultilingualCardControllerUpdateCardWithConcept,
	type WordType,
} from '@esm-front/shared';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';
import type { MultilingualCardFormSchemaType } from '@esm-front/shared/schema';
import { useVocabularyContext } from './vocabulary-context';
import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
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

type FileFieldType = 'source_audio' | 'target_audio' | 'image';

interface UseCardSubmitProps {
	readonly setOpen: (open: boolean) => void;
	readonly cardData?: MultilingualCardResponseDto | null;
	readonly cardId?: string;
	readonly setCardId: (id: string | null) => void;
}

export function useCardSubmit({
	setOpen,
	cardData,
	cardId,
	setCardId,
}: UseCardSubmitProps) {
	const { t } = useTranslation();
	const { reset, setValue } = useFormContext<MultilingualCardFormSchemaType>();
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isDeletingFile, setIsDeletingFile] = useState(false);
	const queryClient = useQueryClient();

	/** Mutations */
	const createMutation = useMultilingualCardControllerCreateCardWithConcept();
	const updateMutation = useMultilingualCardControllerUpdateCardWithConcept();
	const uploadMutation = useFileControllerUploadFile();
	const deleteMutation = useFileControllerDelete();

	const id = cardId;

	const { userData, creatorType } = useVocabularyContext();

	// Track uploaded file IDs for cleanup on error
	const uploadedFileIdsRef = useRef<string[]>([]);

	/**
	 * Handle file deletion: first update the card to remove the file reference,
	 * then delete the file from file API
	 */
	async function handleFileDelete(
		fileId: string,
		fieldType: FileFieldType,
	): Promise<boolean> {
		if (!id) {
			// If no card ID, just clear the form field (new card mode)
			setValue(fieldType, null, { shouldDirty: true });
			return true;
		}

		setIsDeletingFile(true);

		try {
			// Build update data based on field type
			const updateData: Record<string, string | null> = {};
			if (fieldType === 'source_audio') {
				updateData.source_audio_file_id = null;
			} else if (fieldType === 'target_audio') {
				updateData.target_audio_file_id = null;
			} else if (fieldType === 'image') {
				updateData.image_id = null;
			}

			// First, update the card to remove the file reference
			await updateMutation.mutateAsync({
				id,
				data: updateData,
			});

			// Then delete the file from file API (silently, don't block on errors)
			try {
				await deleteMutation.mutateAsync({ idOrPath: fileId });
			} catch (fileDeleteError) {
				// Non-critical — card reference already removed
			}

			// Clear form field
			setValue(fieldType, null, { shouldDirty: true });

			// Invalidate queries to refresh data
			queryClient.invalidateQueries({
				queryKey: ['/api/vocabulary/multilingual-cards'],
				exact: false,
			});

			setIsDeletingFile(false);
			return true;
		} catch (error) {
			// Non-critical cleanup failure
			handleApiError(error);
			setIsDeletingFile(false);
			return false;
		}
	}

	async function onSubmit(values: MultilingualCardFormSchemaType) {
		setIsSubmitting(true);
		uploadedFileIdsRef.current = [];

		try {
			const orgId =
				creatorType === 'ADMINISTRATION'
					? userData?.active_org_id || '1'
					: userData?.active_org_id;

			if (!orgId) {
				toast.error(t("Tashkilot ma'lumotlari topilmadi"));
				setIsSubmitting(false);
				return;
			}

			// Upload files if they are File objects
			let sourceAudioId: string | undefined;
			let targetAudioId: string | undefined;
			let imageId: string | undefined;

			// Upload source audio
			if (values.source_audio instanceof File) {
				sourceAudioId =
					(await uploadFile(values.source_audio, orgId, uploadMutation)) ||
					undefined;
				if (sourceAudioId) uploadedFileIdsRef.current.push(sourceAudioId);
			} else if (typeof values.source_audio === 'string') {
				sourceAudioId = values.source_audio;
			}

			// Upload target audio
			if (values.target_audio instanceof File) {
				targetAudioId =
					(await uploadFile(values.target_audio, orgId, uploadMutation)) ||
					undefined;
				if (targetAudioId) uploadedFileIdsRef.current.push(targetAudioId);
			} else if (typeof values.target_audio === 'string') {
				targetAudioId = values.target_audio;
			}

			// Upload image
			if (values.image instanceof File) {
				imageId =
					(await uploadFile(values.image, orgId, uploadMutation)) || undefined;
				if (imageId) uploadedFileIdsRef.current.push(imageId);
			} else if (typeof values.image === 'string') {
				imageId = values.image;
			}

			// If we have an ID, it's edit mode - cardData must be present
			if (id) {
				if (!cardData) {
					toast.error(t("Kartochka ma'lumotlari yuklanmadi"));
					setIsSubmitting(false);
					return;
				}

				// Get paired examples from form
				const examples =
					values.examples
						?.filter(
							(e: { source_sentence: string; target_sentence: string }) =>
								e.source_sentence?.trim() && e.target_sentence?.trim(),
						)
						.map((e: { source_sentence: string; target_sentence: string }) => ({
							source_sentence: e.source_sentence,
							target_sentence: e.target_sentence,
						})) || [];

				// Update card with all related data in single request
				updateMutation.mutate(
					{
						id,
						data: {
							source_text: values.source_text || undefined,
							target_text: values.target_text || undefined,
							source_pronunciation: values.source_pronunciation || undefined,
							target_pronunciation: values.target_pronunciation || undefined,
							word_type: (values.word_type as WordType) || undefined,
							cefr_level: (values.cefr_level as CEFRLevel) || undefined,
							source_definition: values.source_definition || undefined,
							target_definition: values.target_definition || undefined,
							examples: examples.length > 0 ? examples : undefined,
							target_synonyms:
								values.target_synonyms
									?.map((s) => s?.trim())
									.filter((s): s is string => !!s) ?? undefined,
							tags: values.tags || undefined,
							deck_id: values.deck_id || undefined,
							// File IDs
							source_audio_file_id: sourceAudioId,
							target_audio_file_id: targetAudioId,
							image_id: imageId,
						},
					},
					{
						onSuccess: () => {
							uploadedFileIdsRef.current = []; // Clear tracking on success
							queryClient.invalidateQueries({
								queryKey: ['/api/vocabulary/multilingual-cards'],
								exact: false,
							});
							queryClient.invalidateQueries({
								queryKey: ['/api/vocabulary-card'],
								exact: false,
							});
							queryClient.refetchQueries({
								queryKey: ['/api/vocabulary/multilingual-cards'],
								exact: false,
							});
							toast.success(t('Kartochka muvaffaqiyatli yangilandi'));
							reset({}, { keepValues: true });
							setCardId(null);
							setOpen(false);
						},
						onError: async (err) => {
							// Cleanup uploaded files on error
							for (const fileId of uploadedFileIdsRef.current) {
								try {
									await deleteMutation.mutateAsync({ idOrPath: fileId });
								} catch (e) {
									// Non-critical cleanup failure
								}
							}
							uploadedFileIdsRef.current = [];
							handleApiError(err);
						},
						onSettled: () => {
							setIsSubmitting(false);
						},
					},
				);
			} else {
				// Create new card
				createMutation.mutate(
					{
						data: {
							source_language_code: values.source_language_code as LanguageCode,
							target_language_code: values.target_language_code as LanguageCode,
							source_text: values.source_text,
							target_text: values.target_text,
							source_pronunciation: values.source_pronunciation || undefined,
							target_pronunciation: values.target_pronunciation || undefined,
							word_type: (values.word_type as WordType) || undefined,
							cefr_level: (values.cefr_level as CEFRLevel) || undefined,
							source_definition: values.source_definition || undefined,
							target_definition: values.target_definition || undefined,
							examples:
								values.examples
									?.filter(
										(e: { source_sentence: string; target_sentence: string }) =>
											e.source_sentence?.trim() && e.target_sentence?.trim(),
									)
									.map((e: { source_sentence: string; target_sentence: string }) => ({
										source_sentence: e.source_sentence,
										target_sentence: e.target_sentence,
									})) || undefined,
							target_synonyms:
								values.target_synonyms
									?.map((s) => s?.trim())
									.filter((s): s is string => !!s) ?? undefined,
							tags: values.tags || undefined,
							deck_id: values.deck_id || undefined,
							created_by: userData?.id || '',
							creator_type: creatorType,
							// File IDs
							source_audio_file_id: sourceAudioId,
							target_audio_file_id: targetAudioId,
							image_id: imageId,
						},
					},
					{
						onSuccess: () => {
							uploadedFileIdsRef.current = []; // Clear tracking on success
							queryClient.invalidateQueries({
								queryKey: ['/api/vocabulary/multilingual-cards'],
								exact: false,
							});
							queryClient.refetchQueries({
								queryKey: ['/api/vocabulary/multilingual-cards'],
								exact: false,
							});
							toast.success(t("Kartochka muvaffaqiyatli qo'shildi"));
							reset();
							setOpen(false);
						},
						onError: async (err) => {
							// Cleanup uploaded files on error
							for (const fileId of uploadedFileIdsRef.current) {
								try {
									await deleteMutation.mutateAsync({ idOrPath: fileId });
								} catch (e) {
									// Non-critical cleanup failure
								}
							}
							uploadedFileIdsRef.current = [];
							handleApiError(err);
						},
						onSettled: () => {
							setIsSubmitting(false);
						},
					},
				);
			}
		} catch (error) {
			// Cleanup uploaded files on error
			for (const fileId of uploadedFileIdsRef.current) {
				try {
					await deleteMutation.mutateAsync({ idOrPath: fileId });
				} catch (e) {
					// Non-critical cleanup failure
				}
			}
			uploadedFileIdsRef.current = [];
			handleApiError(error);
			setIsSubmitting(false);
		}
	}

	return {
		onSubmit,
		handleFileDelete,
		isPending:
			isSubmitting ||
			createMutation.isPending ||
			updateMutation.isPending ||
			uploadMutation.isPending,
		isDeletingFile,
	};
}
