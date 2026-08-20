import {
	handleApiError,
	useGroupNotesControllerDeleteGroupNotes,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../../main';

export function useDeleteGroupNotes() {
	const confirm = useConfirm();
	const { t } = useTranslation();

	const deleteMutation = useGroupNotesControllerDeleteGroupNotes();
	const deleteGroupNotesById = useCallback(
		(id: string) => {
			confirm({
				title: t("Ushbu eslatmani  o'chirib tashlamoqchimisiz?"),
				body: t("Bu amalni ortga qaytarib bo'lmaydi"),
				actionButton: t('Oʻchirish'),
				cancelButton: t('Bekor qilish'),
			}).then(() => {
				deleteMutation.mutate(
					{ id },
					{
						onSuccess: () => {
							toast.success(t("Muvaffaqiyatli o'chirildi"));
							queryClient.invalidateQueries({ queryKey: ['group-notes'] });
						},
						onError: (err) => handleApiError(err),
					},
				);
			});
		},
		[deleteMutation, queryClient],
	);

	return { deleteGroupNotesById };
}
