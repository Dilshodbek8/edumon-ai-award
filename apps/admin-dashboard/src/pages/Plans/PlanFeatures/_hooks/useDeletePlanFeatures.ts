import { usePlanFeatureControllerRemove } from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { AxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';

export function useDeletePlanFeatures() {
	const deleteMutation = usePlanFeatureControllerRemove();
	const confirm = useConfirm();
	const { t } = useTranslation();

	const handleDeletePlanFeatures = (id: string) => {
		confirm({
			title: t('Haqiqatan ham ushbu tarif rejasini oʻchirib tashlamoqchimisiz'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['plans-features'] });
						toast.success(t("Muvaffaqiyatli o'chirildi"));
					},
					onError: (err) => {
						if (err instanceof AxiosError) toast.error(err.response?.data?.message);
					},
				},
			);
		});
	};

	return { handleDeletePlanFeatures };
}
