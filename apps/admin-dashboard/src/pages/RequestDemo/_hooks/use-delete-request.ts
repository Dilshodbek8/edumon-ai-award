import {
	handleApiError,
	useRequestForDemoControllerRemove,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';

export function useDeleteRequest() {
	const confirm = useConfirm();
	const { t } = useTranslation();
	const deleteMutation = useRequestForDemoControllerRemove();

	function handleDeleteRequest(id: string) {
		confirm({
			title: t('Ushbu so‘rovni o‘chirmoqchimisiz?'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						toast.success(t('Request deleted successfully'));
						queryClient.invalidateQueries({ queryKey: ['request-for-demo'] });
					},
					onError: (err) => {
						handleApiError(err);
					},
				},
			);
		});
	}

	return { handleDeleteRequest };
}
