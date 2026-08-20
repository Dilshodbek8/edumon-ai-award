import {
	handleApiError,
	usePaymentMethodControllerDelete,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';

export const useDeletePaymentMethod = () => {
	const deleteMutation = usePaymentMethodControllerDelete({
		mutation: {
			onSuccess: () => {
				toast.success(t("To'lov turi muvaffaqiyatli o'chirildi"));
				queryClient.invalidateQueries({
					queryKey: ['payment-methods'],
				});
			},
			onError: (err) => handleApiError(err),
		},
	});

	const confirm = useConfirm();
	const { t } = useTranslation();

	function handleDeletePaymentMethods(id: string) {
		confirm({
			title: t("Ushbu to'lov turini o'chirmoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Bu amal to'lovni o'chiradi"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutate({ id });
		});
	}

	return { handleDeletePaymentMethods };
};
