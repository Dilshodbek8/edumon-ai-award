import { useTestFolderControllerRemove } from '@esm-front/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useConfirm } from '../confirm-modal/hooks/use-confirm';

export const useTestFolderDelete = () => {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const confirm = useConfirm();

	const { mutate: deleteFolderMutation, isPending } =
		useTestFolderControllerRemove({
			mutation: {
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['/api/test-folder'],
						exact: false,
					});
					toast.success(t("To'plam muvaffaqiyatli o'chirildi"));
				},
				onError: () => {
					toast.error(t("To'plamni o'chirishda xatolik yuz berdi"));
				},
			},
		});

	const handleDeleteFolder = useCallback(
		(folderId: string) => {
			confirm({
				title: t(
					"Haqiqatan ham bu to'plamni oʻchirib tashlamoqchimisiz?",
				),
				body: t("Bu amalni ortga qaytarib bo'lmaydi"),
				actionButton: t("O'chirish"),
				cancelButton: t('Bekor qilish'),
			}).then(() => {
				deleteFolderMutation({ id: folderId });
			});
		},
		[confirm, deleteFolderMutation, t],
	);

	return { handleDeleteFolder, isPending };
};
