import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { Coins } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import GroupPaymentForm from './group-payment-form';

interface Props {
	readonly open: boolean;
	readonly setOpen: Dispatch<SetStateAction<boolean>>;
}

export default function UpdatePaymentGroupDrawer({ setOpen, open }: Props) {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);

	const {
		formState: { isDirty },
		reset,
	} = useFormContext();

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setOpen(modalState);
			reset();
		},
	});

	return (
		<Credenza open={open} onOpenChange={(open) => handleStateChange(open)}>
			<CredenzaContent className="px-0 pb-0 max-w-full md:max-w-xl w-full">
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<Coins />
					</Button>
					<CredenzaTitle className="my-3 font-medium">
						{t("Guruh to'lovini yangilash")}
					</CredenzaTitle>
				</CredenzaHeader>
				<GroupPaymentForm close={setOpen} />
			</CredenzaContent>
		</Credenza>
	);
}
