import { handleApiError, useDayOffsControllerRemove } from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export const useDeleteDayOffs = () => {
	const deleteMutation = useDayOffsControllerRemove();
	const confirm = useConfirm();
	const { t } = useTranslation();

	// handle delete dayoffs
	const delDayoffs = (id: string) => {
		confirm({
			title: t('Haqiqatdan ham bu dam olish kuni oʻchirib tashlamoqchimisiz?'),
			actionButton: t('Oʻchirish'),
			cancelButton: t('Bekor qilish'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['dayoffs'] });
						toast.success(t("Muvaffaqiyatli o'chirildi"));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	return { delDayoffs };
};
