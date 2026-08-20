import { useStudentDiscountControllerDeleteStudentDiscount } from '@esm-front/shared';
import { useConfirm } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { queryClient } from '../../../../../../../main';

interface Props {
	setActions: SetPageActions;
}
export function useDeleteGroupDiscount({ setActions }: Props) {
	const deleteMutation = useStudentDiscountControllerDeleteStudentDiscount();
	const confirm = useConfirm();
	const { t } = useTranslation();

	const deleteGroupDiscountById = (id: string) => {
		setActions({ isOpen: false, type: 'delete' });
		confirm({
			title: t("Ushbu chegirmani o'chirib tashlamoqchimisiz?"),
			body: t("Bu amalni ortga qaytarib bo'lmaydi"),
			actionButton: t('Oʻchirish'),
			cancelButton: t('Bekor qilish'),
		}).then(() => {
			deleteMutation.mutate(
				{ id },
				{
					onSuccess: () => {
						toast.success(t('Chegirma muvaffaqiyatli oʻchirib tashlandi'));
						queryClient.invalidateQueries({ queryKey: ['/api/student-discount'] });
					},
				},
			);
		});
	};

	return { deleteGroupDiscountById, isPending: deleteMutation.isPending };
}
