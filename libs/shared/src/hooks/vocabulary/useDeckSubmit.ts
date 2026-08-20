import {
	handleApiError,
	useDeckControllerCreate,
	useDeckControllerUpdate,
} from '@esm-front/shared';
import type { DeckFormSchemaType } from '@esm-front/shared/schema';
import { useVocabularyContext } from './vocabulary-context';
import { useQueryClient } from '@tanstack/react-query';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { parseAsString, useQueryState } from 'nuqs';

interface UseDeckSubmitProps {
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

function invalidateDeckQueries(queryClient: ReturnType<typeof useQueryClient>) {
	queryClient.invalidateQueries({
		queryKey: ['/api/vocabulary-deck'],
		exact: false,
	});
	queryClient.invalidateQueries({
		queryKey: ['/api/vocabulary-deck/tree'],
		exact: false,
	});
}

export function useDeckSubmit({ setOpen }: UseDeckSubmitProps) {
	const { t } = useTranslation();
	const { reset } = useFormContext<DeckFormSchemaType>();
	const queryClient = useQueryClient();

	/** Mutations */
	const createMutation = useDeckControllerCreate();
	const updateMutation = useDeckControllerUpdate();

	const [id, setId] = useQueryState('id', parseAsString.withDefault(''));

	const { userData, creatorType } = useVocabularyContext();

	function onSubmit(values: DeckFormSchemaType) {
		const isAdmin = creatorType === 'ADMINISTRATION';
		const payload = {
			name: values.name,
			description: values.description || undefined,
			...(isAdmin ? {} : { org_id: userData?.active_org_id as string }),
			created_by: userData!.id,
			creator_type: creatorType,
			...(isAdmin ? {} : { course_id: values.course_id || undefined }),
			branches: isAdmin ? [] : (values.branches || []),
			subject_id: values.subject_id || undefined,
			parent_deck_id: values.parent_deck_id || undefined,
		};

		if (id) {
			// Update existing deck
			updateMutation.mutate(
				{
					id,
					data: payload,
				},
				{
					onSuccess: () => {
						invalidateDeckQueries(queryClient);
						toast.success(t("To'plam muvaffaqiyatli yangilandi"));
						reset({}, { keepValues: true });
						setId(null);
						setOpen(false);
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			// Create new deck
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						invalidateDeckQueries(queryClient);
						toast.success(t("To'plam muvaffaqiyatli yaratildi"));
						reset();
						setOpen(false);
					},
					onError: (err) => handleApiError(err),
				},
			);
		}
	}

	return {
		onSubmit,
		isPending: updateMutation.isPending || createMutation.isPending,
	};
}
