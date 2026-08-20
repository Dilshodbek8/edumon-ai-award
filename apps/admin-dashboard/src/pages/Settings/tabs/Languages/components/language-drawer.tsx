import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { Languages } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import LanguageForm from './language-form';

interface ILanguageDrawerProps {
	readonly isOpen: boolean;
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
}

const LanguageDrawer = ({ isOpen, setIsOpen }: ILanguageDrawerProps) => {
	const { t } = useTranslation();
	const form = useFormContext();
	const [code, setCode] = useQueryState('code', parseAsString);

	const {
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) {
				setCode(null);
			}
			setIsOpen(modalState);
			form.reset();
		},
	});

	return (
		<Credenza open={isOpen} onOpenChange={handleStateChange}>
			<CredenzaContent className="w-full max-w-full px-0 pb-0 md:max-w-xl">
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<Languages className="h-5 w-5" />
					</Button>
					<CredenzaTitle className="my-3 font-medium">
						{code ? t('Tilni tahrirlash') : t("Til qo'shish")}
					</CredenzaTitle>
				</CredenzaHeader>
				<LanguageForm setOpen={setIsOpen} />
			</CredenzaContent>
		</Credenza>
	);
};

export default LanguageDrawer;
