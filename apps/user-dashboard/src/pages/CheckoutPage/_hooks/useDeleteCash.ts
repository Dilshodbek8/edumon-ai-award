import {
	handleApiError,
	useCashRegisterControllerRemove,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';

export function useDeleteCash() {
	const { mutateAsync, isPending } = useCashRegisterControllerRemove();

	const confirm = useConfirm();

	const { t } = useTranslation();

	function handleDelete(id: string) {
		confirm({
			title: t("Haqiqatan ham bu kassa ni o'chirib tashlamoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Ushbu amalni ortga qaytarib bo'lmaydi"),
			cancelButton: t('Bekor qilish'),
			isPending,
		}).then(() => {
			mutateAsync(
				{ id },
				{
					onSuccess: () => {
						toast.success(t("Kassa muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({
							queryKey: ['cash-register'],
						});
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	}

	return {
		handleDelete,
		isPending,
	};
}
