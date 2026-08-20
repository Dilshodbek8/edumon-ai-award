import type { LanguageResponseDto } from '@esm-front/shared';
import {
	Button,
} from '../button';
import {
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
} from '../credenza';
import { useFormConfirmationHandler } from '../../hooks';
import type { MultilingualCardFormSchemaType } from '@esm-front/shared/schema';
import { Languages } from 'lucide-react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { CardForm } from './card-form';

interface CardDrawerProps {
	open: boolean;
	setOpen: (open: boolean) => void;
	languages: LanguageResponseDto[];
	cardId: string;
	setCardId: (id: string | null) => void;
}

export function CardDrawer({
	open,
	setOpen,
	languages,
	cardId,
	setCardId,
}: CardDrawerProps) {
	const { t } = useTranslation();

	const {
		reset,
		formState: { isDirty },
	} = useFormContext<MultilingualCardFormSchemaType>();

	const isEditMode = !!cardId;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setCardId(null);
			setOpen(modalState);
			reset();
		},
	});

	return (
		<Credenza open={open} onOpenChange={handleStateChange}>
			<CredenzaContent className="w-full max-w-full px-0 pb-0 md:max-w-xl">
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<Languages className="h-5 w-5" />
					</Button>
					<CredenzaTitle className="my-2 font-medium text-xl">
						{isEditMode ? t('Kartochkani tahrirlash') : t("Yangi kartochka qo'shish")}
					</CredenzaTitle>
				</CredenzaHeader>
				<CardForm
					setOpen={setOpen}
					languages={languages}
					cardId={cardId}
					setCardId={setCardId}
				/>
			</CredenzaContent>
		</Credenza>
	);
}
