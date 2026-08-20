import {
	handleApiError,
	useTransactionTypesControllerDeleteSingleTransactionTypes,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export const useDeleteTransactionTypes = () => {
	const { t } = useTranslation();
	const deleteMutation =
		useTransactionTypesControllerDeleteSingleTransactionTypes();

	const confirm = useConfirm();

	function handleDeleteTransactionType(id: number) {
		confirm({
			title: t("Ushbu tranzaksiya turini o'chirib tashlamoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate(
				{ id: id.toString() },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['transaction-types'],
						});
						toast.success(t('Transaction type deleted successfully'));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	}

	return {
		handleDeleteTransactionType,
	};
};
