import {
	handleApiError,
	useLeadCommentsControllerDeleteLeadComments,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../main';

interface Props {
	readonly setActions: SetPageActions;
}

export default function useLeadCommentActions({ setActions }: Props) {
	const { t } = useTranslation();
	const [, setCommentId] = useQueryState('id', parseAsString);
	const confirm = useConfirm();
	const deleteMutation = useLeadCommentsControllerDeleteLeadComments();

	const deleteLeadCommentById = useCallback(
		(id: string) => {
			confirm({
				title: t("Ushbu izohni o'chirib tashlamoqchimisiz?"),
				body: t("Bu amalni ortga qaytarib bo'lmaydi"),
				actionButton: t('Oʻchirish'),
				cancelButton: t('Bekor qilish'),
				isPending: deleteMutation.isPending,
			}).then(() => {
				deleteMutation.mutate(
					{ id },
					{
						onSuccess: () => {
							toast.success(t("Muvaffaqiyatli o'chirildi"));
							queryClient.invalidateQueries({ queryKey: ['lead-comments'] });
						},
						onError: (err) => handleApiError(err),
					},
				);
			});
		},
		[deleteMutation, queryClient],
	);

	const updateLeadCommentById = (id: string) => {
		setActions({ isOpen: true, type: 'update' });
		setCommentId(id);
	};

	return { updateLeadCommentById, deleteLeadCommentById };
}
