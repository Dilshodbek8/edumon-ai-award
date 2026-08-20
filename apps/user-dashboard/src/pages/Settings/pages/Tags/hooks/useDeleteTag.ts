import {
	handleApiError,
	useTagsControllerDeleteSingleTags,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export function useDeleteTag() {
	const confirm = useConfirm();
	const { t } = useTranslation();
	const deleteMutation = useTagsControllerDeleteSingleTags();

	const deleteTagById = (id: string) => {
		confirm({
			title: t('Haqiqatan ham bu tagni oʻchirib tashlamoqchimisiz?'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['tags'] });
						toast.success(t("Muvaffaqiyatli o'chirildi"));
					},

					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	return {
		deleteTagById,
	};
}
