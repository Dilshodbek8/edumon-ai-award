import {
	handleApiError,
	useDistrictControllerRemove,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';

export function useDeleteDistrict() {
	const deleteMutation = useDistrictControllerRemove();

	const confirm = useConfirm();

	const { t } = useTranslation();

	function handleDeleteDistrict(id: string) {
		confirm({
			title: t("Ushbu tumanni o'chirmoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						toast.success(t("Tuman muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({ queryKey: ['catalog/district'] });
					},
					onError: (error) => {
						handleApiError(error);
					},
				},
			);
		});
	}

	return { handleDeleteDistrict };
}
