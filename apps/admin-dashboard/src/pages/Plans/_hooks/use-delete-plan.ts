import { useSubscriptionControllerDeletePlan } from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { AxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';

export const useDeletePlan = () => {
	const deleteMutation = useSubscriptionControllerDeletePlan();
	const confirm = useConfirm();

	const { t } = useTranslation();

	function handleDelete(id: string) {
		confirm({
			title: t("Haqiqatan ham ushbu tarifni o'chirib tashlamoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						toast.success(t(`Plan muvaffaqiyatli o'chirildi`));
						queryClient.invalidateQueries({ queryKey: ['subscription/plans'] });
					},
					onError: (err) => {
						if (err instanceof AxiosError) toast.error(err.response?.data.message);
					},
				},
			);
		});
	}

	return { handleDelete };
};
