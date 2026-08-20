import {
	handleApiError,
	useBookingSpecialDayControllerRemove,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';

export function useDeleteBookingSpecialDays() {
	const deleteMutation = useBookingSpecialDayControllerRemove();
	const confirm = useConfirm();
	const { t } = useTranslation();

	function handleDelete(id: string) {
		confirm({
			title: t('Haqiqatan ham ushbu maxsus kunni oʻchirib tashlamoqchimisiz?'),
			actionButton: t("O'chirish"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['booking-special-days'],
						});
						toast.success(t("Muvaffaqiyatli o'chirildi"));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	}
	return {
		handleDelete,
		deleteMutation,
	};
}
