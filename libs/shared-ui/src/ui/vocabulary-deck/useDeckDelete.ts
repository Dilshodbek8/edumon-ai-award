import { useDeckControllerRemove } from '@esm-front/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useConfirm } from '../confirm-modal/hooks/use-confirm';

export const useDeckDelete = () => {
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const confirm = useConfirm();

	const { mutate: deleteDeckMutation, isPending } = useDeckControllerRemove({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['/api/vocabulary-deck'],
					exact: false,
				});
				queryClient.invalidateQueries({
					queryKey: ['/api/vocabulary-deck/tree'],
					exact: false,
				});
				toast.success(t("To'plam muvaffaqiyatli o'chirildi"));
			},
			onError: () => {
				toast.error(t("To'plamni o'chirishda xatolik yuz berdi"));
			},
		},
	});

	const handleDeleteDeck = useCallback(
		(deckId: string, cardCount?: number) => {
			const hasCards = cardCount && cardCount > 0;
			confirm({
				title: t("Haqiqatan ham bu to'plamni oʻchirib tashlamoqchimisiz?"),
				body: hasCards
					? t(
							"Bu to'plam ichidagi {{count}} ta kartochka ham o'chiriladi. Bu amalni ortga qaytarib bo'lmaydi.",
							{ count: cardCount },
						)
					: t("Bu amalni ortga qaytarib bo'lmaydi"),
				actionButton: t("O'chirish"),
				cancelButton: t('Bekor qilish'),
			}).then(() => {
				deleteDeckMutation({ id: deckId });
			});
		},
		[confirm, deleteDeckMutation, t],
	);

	return { handleDeleteDeck, isPending };
};
