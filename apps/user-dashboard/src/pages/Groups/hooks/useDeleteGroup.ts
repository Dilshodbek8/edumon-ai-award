import { handleApiError, useGroupControllerRemove } from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../main';

export function useDeleteGroup() {
	const { t } = useTranslation();

	const { mutateAsync, isPending } = useGroupControllerRemove({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: ['group'] });
				toast.success(t("Muvaffaqiyatli o'chirildi"));
			},
			onError: (error) => handleApiError(error),
		},
	});

	const confirm = useConfirm();

	const handleDeleteGroup = (id: string) => {
		confirm({
			title: t("Ushbu guruhni o'chirishni xoxlaysizmi?"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			isPending,
		}).then(() => {
			mutateAsync({ id });
		});
	};

	return { handleDeleteGroup };
}
