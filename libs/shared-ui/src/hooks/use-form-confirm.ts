import { useTranslation } from 'react-i18next';
import { useConfirm } from '../ui/confirm-modal';

interface FormModalHandlerProps {
	isDirty: boolean;
	onConfirm: ({ modalState }: { modalState: boolean }) => void;
	onCancel?: ({
		modalState,
	}: {
		modalState: boolean;
		catchOptions: boolean;
	}) => void;
}

export function useFormConfirmationHandler({
	isDirty,
	onConfirm,
}: FormModalHandlerProps) {
	const { t } = useTranslation();
	const confirm = useConfirm();

	const handleStateChange = async (newState: boolean) => {
		if (isDirty) {
			confirm({
				title: t("Bu amal o'zgarishlarni bekor qiladi"),
				body: t("Saqlanmagan o'zgarishlarni o'chirmoqchimisiz?"),
				actionButton: t('Yopish'),
				cancelButton: t('Bekor qilish'),
			}).then(() => {
				onConfirm({ modalState: newState });
			});
		} else {
			onConfirm({ modalState: newState });
		}
	};

	return {
		handleStateChange,
	};
}
