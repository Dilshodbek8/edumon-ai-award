import { useSyllabusControllerDeleteSyllabusTheme } from '@esm-front/shared';
import { parseAsString, useQueryState } from 'nuqs';
import { useConfirm } from '@esm-front/shared-ui';
import { queryClient } from '@user-dashboard/main';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export const useDeleteSyllabusTheme = () => {
	const deleteMutation = useSyllabusControllerDeleteSyllabusTheme();
	const confirm = useConfirm();
	const [, setId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();
	const handleDeleteSyllabusThemeById = useCallback(
		(id: string) => {
			setId(null);
			confirm({
				title: t('Haqiqatan ham bu mavzuni oʻchirib tashlamoqchimisiz?'),
				body: t("Bu amalni ortga qaytarib bo'lmaydi"),
				actionButton: t('Oʻchirish'),
				cancelButton: t('Bekor qilish'),
			})
				.then(() => {
					deleteMutation.mutate(
						{ id },
						{
							onSuccess: () => {
								toast.success(t("Muvaffaqiyatli o'chirildi"));
								queryClient.invalidateQueries({
									queryKey: ['syllabus-themes'],
								});
							},
							onError: () => {
								toast.error(t("O'chirishda xatolik"));
							},
						},
					);
				})
				.catch(() => {});
		},
		[deleteMutation, confirm, setId, t],
	);

	return {
		handleDeleteSyllabusThemeById,
	};
};
