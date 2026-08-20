import { useVocabularyCardControllerRemove } from '@esm-front/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useConfirm } from '../confirm-modal/hooks/use-confirm';

export const useCardDelete = () => {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const confirm = useConfirm();

	const { mutate: deleteCardMutation, isPending } =
		useVocabularyCardControllerRemove({
			mutation: {
				onSuccess: () => {
					queryClient.invalidateQueries({
						queryKey: ['/api/vocabulary/multilingual-cards'],
						exact: false,
					});
					toast.success(t("Kartochka muvaffaqiyatli o'chirildi"));
				},
				onError: () => {
					toast.error(t("Kartochkani o'chirishda xatolik yuz berdi"));
				},
			},
		});

	const handleDeleteCard = useCallback(
		(cardId: string) => {
			confirm({
				title: t('Haqiqatan ham bu kartochkani oʻchirib tashlamoqchimisiz?'),
				body: t("Bu amalni ortga qaytarib bo'lmaydi"),
				actionButton: t("O'chirish"),
				cancelButton: t('Bekor qilish'),
			}).then(() => {
				deleteCardMutation({ id: cardId });
			});
		},
		[confirm, deleteCardMutation, t],
	);

	return { handleDeleteCard, isPending };
};
