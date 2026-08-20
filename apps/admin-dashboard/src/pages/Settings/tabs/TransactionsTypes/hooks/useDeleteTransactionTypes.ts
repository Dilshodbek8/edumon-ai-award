import {
	handleApiError,
	useTransactionTypesControllerDeleteSingleTransactionTypes,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';

export const useDeleteTransactionTypes = () => {
	const { t } = useTranslation();
	const deleteMutation =
		useTransactionTypesControllerDeleteSingleTransactionTypes();

	const confirm = useConfirm();

	function handleDeleteTransactionType(id: number) {
		if (!id) return;

		confirm({
			title: t('Ushbu tranzaksiya turini o‘chirib tashlamoqchimisiz?'),
			actionButton: t("O'chirish"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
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
