import { useFormControllerDeleteOne } from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { AxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';

export const useDeleteFormById = () => {
	const confirm = useConfirm();
	const { t } = useTranslation();
	const deleteMutation = useFormControllerDeleteOne();

	const handleDeleteById = ({ id }: { id: string }) => {
		confirm({
			title: t('Haqiqatan ham bu shaklni oʻchirib tashlamoqchimisiz?'),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['form'] });
						toast.success(t("Shakl muvaffaqiyatli o'chirildi"));
					},
					onError: (err) => {
						if (err instanceof AxiosError) toast.error(err.response?.data.message);
					},
				},
			);
		});
	};

	return {
		handleDeleteById,
		isLoading: deleteMutation.isPending,
	};
};
