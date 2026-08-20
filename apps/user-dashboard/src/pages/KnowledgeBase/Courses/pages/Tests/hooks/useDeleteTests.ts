import { useTestControllerRemove } from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { AxiosError } from 'axios';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../main';

export function useDeleteTests() {
	const { t } = useTranslation();
	const confirm = useConfirm();
	const deleteTest = useTestControllerRemove();

	const deleteTestById = (id: string) => {
		confirm({
			title: t("Bu testni o'chirishni istaysizmi ?"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteTest.mutate(
				{ id },
				{
					onSuccess: () => {
						toast.success(t("Test muvaffaqiyatli o'chirildi"));
						queryClient.invalidateQueries({ queryKey: ['test'] });
					},
					onError: (err: any) => {
						if (err instanceof AxiosError) {
							toast.error(err.response?.data.message);
						}
					},
				},
			);
		});
	};

	return { deleteTestById };
}
