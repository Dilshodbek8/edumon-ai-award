import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { Dispatch, SetStateAction } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import SubjectsForm from './subjects-form';

interface ISubjectsDrawerProps {
	readonly isOpen: boolean;
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
}

const SubjectsDrawer = ({ isOpen, setIsOpen }: ISubjectsDrawerProps) => {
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
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="24"
							height="24"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
							className="lucide lucide-letter-text-icon lucide-letter-text"
						>
							<path d="M15 12h6" />
							<path d="M15 6h6" />
							<path d="m3 13 3.553-7.724a.5.5 0 0 1 .894 0L11 13" />
							<path d="M3 18h18" />
							<path d="M3.92 11h6.16" />
						</svg>
					</Button>
					<CredenzaTitle className="my-3 font-medium">
						{t("Mavzu qo'shish")}
					</CredenzaTitle>
				</CredenzaHeader>
				<SubjectsForm setIsOpen={setIsOpen} />
			</CredenzaContent>
		</Credenza>
	);
};

export default SubjectsDrawer;
