import {
	handleApiError,
	useStudentNotificationsControllerDeleteStudentNotifications,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export default function useDeleteNotifications() {
	const { t } = useTranslation();
	const deleteMutation =
		useStudentNotificationsControllerDeleteStudentNotifications({
			mutation: {
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['std-notify'],
					});
					toast.success(t("Muvaffaqiyatli o'chirildi"));
				},
				onError: (err) => handleApiError(err),
			},
		});

	const confirm = useConfirm();

	function handleDelete(id: string) {
		confirm({
			title: t('Haqiqatan ham bu bildirishnomani oʻchirib tashlamoqchimisiz?'),
			actionButton: t("O'chirish"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate({ id });
		});
	}

	return { handleDelete };
}
