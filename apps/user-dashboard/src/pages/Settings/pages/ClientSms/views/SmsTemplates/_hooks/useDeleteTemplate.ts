import {
	handleApiError,
	useSmsTemplatesControllerDeleteSmsTemplates,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export const useDeleteTemplate = () => {
	const { t } = useTranslation();

	const deleteMutation = useSmsTemplatesControllerDeleteSmsTemplates({
		mutation: {
			onSuccess: () => {
				toast.success(t("Muvaffaqiyatli o'chirildi"));
				queryClient.invalidateQueries({ queryKey: ['client-sms-templates'] });
			},
			onError: (err) => handleApiError(err),
		},
	});
	const confirm = useConfirm();

	const handleDeleteTemplate = (id: string) => {
		confirm({
			title: t("Haqiqatan ham ushbu shablonini o'chirib tashlamoqchimisiz ?"),
			actionButton: t("O'chirish"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate({ id });
		});
	};

	return { handleDeleteTemplate };
};
