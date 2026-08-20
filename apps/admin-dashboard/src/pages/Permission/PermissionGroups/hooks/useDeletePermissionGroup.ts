import { usePermissionControllerRemove } from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { AxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';

export const useDeletePermissionGroup = () => {
	const deleteMutation = usePermissionControllerRemove();
	const confirm = useConfirm();
	const { t } = useTranslation();

	const handleDeletePermissionGroup = (id: string) => {
		confirm({
			title: t("Ushbu ruxlatlar guruhini o'chirmoqchimisiz?"),
			actionButton: t("O'chirish"),
			body: t("Bu amal ruxsatlar guruhini o'chiradi."),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						toast.success(t("Ruxsatlar guruhi muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({ queryKey: ['permission-section'] });
					},
					onError: (res) => {
						if (res instanceof AxiosError) toast.error(res.response?.data?.message);
					},
				},
			);
		});
	};

	return { handleDeletePermissionGroup };
};
