import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { MapIcon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { AutoCoinFormSchemaType } from '../schema';
import ActForm from './act-form';

interface Props {
	readonly open: boolean;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export default function ActDialog({ open, setOpen }: Props) {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);

	const form = useFormContext<AutoCoinFormSchemaType>();

	const {
		reset,
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setOpen(modalState);
			reset();
		},
	});

	return (
		<Credenza open={open} onOpenChange={handleStateChange}>
			<CredenzaContent className="px-0 pb-0 md:w-2/3">
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<MapIcon />
					</Button>
					<CredenzaTitle className="my-3 font-medium">
						{t("Yangi avtomatik coin turi qo'shish")}
					</CredenzaTitle>
				</CredenzaHeader>
				<ActForm close={setOpen} />
			</CredenzaContent>
		</Credenza>
	);
}
