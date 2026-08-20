import {
	handleApiError,
	useSyllabusControllerDeleteSyllabus,
} from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export function useDeleteSyllabus() {
	const { isPending, mutateAsync } = useSyllabusControllerDeleteSyllabus({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['syllabus'],
				});
				toast.success(t('Syllabus deleted successfully'));
			},
			onError: (err) => handleApiError(err),
		},
	});

	const confirm = useConfirm();

	const { t } = useTranslation();

	const handleDeleteSyllabus = useCallback((id: string) => {
		confirm({
			title: t("Ushbu o'quv rejasini o'chirishga ishonchingiz komilmi ?"),
			actionButton: t("O'chirish"),
			cancelButton: t('Bekor qilish'),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			isPending,
		}).then(() => {
			mutateAsync({ id });
		});
	}, []);

	return {
		handleDeleteSyllabus,
	};
}
