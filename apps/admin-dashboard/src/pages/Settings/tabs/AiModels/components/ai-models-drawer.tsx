import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { BrainCog } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import AiModelsForm from './ai-models-form';

interface IAiModelsDrawerProps {
	readonly isOpen: boolean;
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
}

const AiModelsDrawer = ({ isOpen, setIsOpen }: IAiModelsDrawerProps) => {
	const { t } = useTranslation();
	const form = useFormContext();
	const [, setId] = useQueryState('id', parseAsString);

	const {
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) {
				setId(null);
			}
			setIsOpen(modalState);
			form.reset();
		},
	});

	return (
		<Credenza open={isOpen} onOpenChange={handleStateChange}>
			<CredenzaContent className="w-full max-w-full px-0 pb-0 md:max-w-2xl">
				<CredenzaHeader className="px-4">
					<Button
						variant="outline"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<BrainCog />
					</Button>
					<CredenzaTitle className="my-3 font-medium">
						{t("Ai model qo'shish")}
					</CredenzaTitle>
				</CredenzaHeader>
				<AiModelsForm setIsOpen={setIsOpen} />
			</CredenzaContent>
		</Credenza>
	);
};

export default AiModelsDrawer;
