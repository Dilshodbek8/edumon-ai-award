import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2 } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { formSchema, type formSchemaType } from '../../schema';
import DynamicFormContent from './dynamic-form-content';

const DynamicFormDrawer: FC<{
	setOpen: Dispatch<SetStateAction<boolean>>;
	open: boolean;
}> = ({ open, setOpen }) => {
	const { t } = useTranslation();

	const form = useForm<formSchemaType>({
		resolver: zodResolver(formSchema(t)),
		mode: 'onChange',
	});

	const {
		reset,
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			setOpen(modalState);
			reset();
		},
	});

	return (
		<Form {...form}>
			<Credenza onOpenChange={handleStateChange} open={open}>
				<CredenzaContent className="px-0 pb-0">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<Building2 className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-2 font-medium">
							{t("Yangi shakl qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<DynamicFormContent />
				</CredenzaContent>
			</Credenza>
		</Form>
	);
};

export default DynamicFormDrawer;
