import { useCourseControllerRemove } from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../main';

export function useCourseDelete() {
	const deleteMutation = useCourseControllerRemove();
	const confirm = useConfirm();
	const { t } = useTranslation();

	const handleDeleteCourse = useCallback(
		(id: string) => {
			confirm({
				title: t('Haqiqatan ham bu kursni oʻchirib tashlamoqchimisiz ?'),
				body: t("Bu amalni ortga qaytarib bo'lmaydi"),
				actionButton: t("O'chirish"),
				cancelButton: t('Bekor qilish'),
			})
				.then(() => {
					deleteMutation.mutate(
						{ id },
						{
							onSuccess: () => {
								toast.success(t('Kurs muvaffaqiyatli oʻchirildi'));
								queryClient.invalidateQueries({ queryKey: ['course'] });
							},
							onError: () => {
								toast.warning(
									t(
										'Kursni oʻchirib boʻlmaydi. Ushbu kurs doirasida bir nechta mavzular mavjud',
									),
								);
							},
						},
					);
				})
				.catch(() => {});
		},
		[confirm, deleteMutation, t],
	);

	return {
		handleDeleteCourse,
	};
}
