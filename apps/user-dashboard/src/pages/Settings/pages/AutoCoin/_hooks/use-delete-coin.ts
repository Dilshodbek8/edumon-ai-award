import { handleApiError, useAutoCoinControllerRemove } from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';

export const useDeleteAutoCoin = () => {
	const confirm = useConfirm();
	const deleteMutation = useAutoCoinControllerRemove();
	const { t } = useTranslation();

	function handleDeleteAutoCoin(id: string) {
		confirm({
			title: t("Avtomatik tangani o'chirmoqchimisiz?"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['auto-coin'],
						});
						toast.success(t('Auto coin deleted successfully'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	}

	return { handleDeleteAutoCoin };
};
