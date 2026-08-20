import {
	handleApiError,
	useStudentNotesControllerDeleteStudentNotes,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export const useDeleteStudentNotes = () => {
	const confirm = useConfirm();
	const deleteMutation = useStudentNotesControllerDeleteStudentNotes({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: ['api/students/notes'] });
				toast.success(t("Muvaffaqiyatli o'chirildi"));
			},
			onError: (error) => handleApiError(error),
		},
	});

	const { t } = useTranslation();

	function handleDelete(id: string) {
		confirm({
			title: t('Haqiqatan ham bu qaydni oʻchirib tashlamoqchimisiz?'),
			actionButton: t("O'chirish"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			cancelButton: 'Bekor qilish',
		}).then(() => {
			deleteMutation.mutate({ id });
		});
	}

	return {
		handleDelete,
	};
};
