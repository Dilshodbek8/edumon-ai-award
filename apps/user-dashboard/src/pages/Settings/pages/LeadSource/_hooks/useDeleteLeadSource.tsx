import {
	handleApiError,
	useLeadSourceControllerDeleteLeadSource,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

const useDeleteLeadSource = () => {
	const confirm = useConfirm();
	const { t } = useTranslation();
	const deleteMutation = useLeadSourceControllerDeleteLeadSource();

	const handleDeleteLeadSource = useCallback((id: string) => {
		confirm({
			title: t("Haqiqatan ham ushbu lead manbani o'chirib yuborasizmi?"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onError: (err) => handleApiError(err),
					onSuccess: () => {
						toast.success(t('Lead source deleted successfully'));
						queryClient.invalidateQueries({ queryKey: ['lead-source'] });
					},
				},
			);
		});
	}, []);

	return {
		handleDeleteLeadSource,
	};
};

export { useDeleteLeadSource };
