import {
	Button,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@esm-front/shared-ui';
import type { FormResponse } from '@esm-front/shared/types';
import { ClipboardX } from 'lucide-react';
import { type Dispatch, memo, type SetStateAction, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import Save from './top-actions/save-elements';

interface ConfirmDialogProps {
	showModal: boolean;
	form: FormResponse;
	isDirty: boolean;
	setShowModal: Dispatch<SetStateAction<boolean>>;
}

export const ConfirmDialog = memo(function ConfirmDialog({
	showModal,
	form,
	isDirty,
	setShowModal,
}: ConfirmDialogProps) {
	const { t } = useTranslation();
	const navigate = useNavigate();

	const handleClose = useCallback(() => {
		setShowModal(false);
	}, [setShowModal]);

	return (
		<Dialog open={showModal}>
			<DialogContent className="max-w-xl">
				<DialogHeader>
					<DialogTitle>{t('Chiqishga ishonchingiz komilmi?')}</DialogTitle>
					<DialogDescription>
						{t(
							"Qilingan o'zgarishlarni saqlab yokida saqlamasdan chiqishingiz mumkun",
						)}
					</DialogDescription>
				</DialogHeader>
				<DialogFooter className="gap-2">
					<Save isDirty={isDirty} setConfirmModalOpen={setShowModal} form={form} />
					<Button
						onClick={() => navigate('/dynamic-page-form')}
						type="button"
						icon={<ClipboardX className="size-4" />}
					>
						{t("O'zgarishlarni saqlamay chiqish")}
					</Button>
					<Button type="button" variant="outline" onClick={handleClose}>
						{t('Bekor qilish')}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
});
