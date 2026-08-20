import type { Dispatch, FC, SetStateAction } from 'react';

import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { DeckFormSchemaType } from '@esm-front/shared/schema';
import { BookMarked } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { DeckForm } from './deck-form';

interface Props {
	readonly open: boolean;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export const DeckDrawer: FC<Props> = ({ open, setOpen }) => {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString.withDefault(''));

	const {
		reset,
		formState: { isDirty },
	} = useFormContext<DeckFormSchemaType>();

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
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
						<BookMarked className="h-5 w-5" />
					</Button>
					<CredenzaTitle className="my-2 font-medium text-xl">
						{t("To'plam qo'shish")}
					</CredenzaTitle>
				</CredenzaHeader>
				<DeckForm setOpen={setOpen} />
			</CredenzaContent>
		</Credenza>
	);
};
