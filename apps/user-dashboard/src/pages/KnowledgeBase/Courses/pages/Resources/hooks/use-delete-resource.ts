import { useResourcesControllerRemove } from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export const useDeleteResource = () => {
	const confirm = useConfirm();
	const queryClient = useQueryClient();

	const { mutateAsync, isPending } = useResourcesControllerRemove();

	const { t } = useTranslation();

	const handleDeleteResource = (resourceId: string) => {
		confirm({
			isPending,
			title: t("Resursni o'chirish"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
		}).then(() => {
			mutateAsync(
				{
					id: resourceId,
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['resources'] });
						toast.success(t('Resource successfully deleted'));
					},
					onError: (err) => {
						if (err instanceof AxiosError) {
							toast.error(err?.response?.data?.message);
						}
					},
				},
			);
		});
	};

	return {
		isPending,
		handleDeleteResource,
	};
};
