import {
	handleApiError,
	useLanguageControllerDelete,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../main';

export function useLanguageDelete() {
	const { t } = useTranslation();
	const confirm = useConfirm();
	const deleteMutation = useLanguageControllerDelete();

	const handleDeleteLanguage = (code: string) => {
		confirm({
			title: t("Ushbu tilni o'chirmoqchisiz"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			isPending: deleteMutation.isPending,
		}).then(() => {
			deleteMutation.mutate(
				{ code },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({
							queryKey: ['/api/vocabulary/languages'],
							exact: false,
						});
						queryClient.refetchQueries({
							queryKey: ['/api/vocabulary/languages'],
							exact: false,
						});
						toast.success(t("Til muvaffaqiyatli o'chirildi"));
					},
					onError: (err) => handleApiError(err),
				},
			);
		});
	};

	return {
		handleDeleteLanguage,
		isDeleting: deleteMutation.isPending,
	};
}
