import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { FormResponse } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit, Pen } from 'lucide-react';
import { type ReactNode, cloneElement, isValidElement, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { EditFormContent } from './EditFormContent';
import { type FormEditInfoType, editFormInfoSchema } from './_schema';
interface Props {
	result: FormResponse;
	trigger?: ReactNode;
}

export const EditFormInfo = ({ result, trigger }: Props) => {
	const [open, setOpen] = useState<PageActionsProps>({
		isOpen: false,
		type: 'update',
	});

	const { t } = useTranslation();

	const form = useForm<FormEditInfoType>({
		resolver: zodResolver(editFormInfoSchema(t)),
		mode: 'onChange',
	});

	const {
		reset,
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			setOpen({ isOpen: modalState, type: 'update' });
			reset();
		},
		onCancel: ({ modalState }) => {
			setOpen({ isOpen: modalState, type: 'update' });
		},
	});

	return (
		<Form {...form}>
			<Credenza open={open?.isOpen} onOpenChange={handleStateChange}>
				{isValidElement(trigger) ? (
					cloneElement(
						trigger as React.ReactElement<{
							onClick?: (e: React.MouseEvent<HTMLElement>) => void;
						}>,
						{
							onClick: (e: React.MouseEvent<HTMLElement>) => {
								(
									trigger.props as {
										onClick?: (e: React.MouseEvent<HTMLElement>) => void;
									}
								).onClick?.(e);
								if (e.defaultPrevented) return;
								setOpen({ isOpen: true, type: 'update' });
							},
						},
					)
				) : (
					<Button
						onClick={() => setOpen({ isOpen: true, type: 'update' })}
						type="button"
						size="md"
						icon={<Edit className="h-4 w-4" />}
					>
						{t('Tahrirlash')}
					</Button>
				)}

				<CredenzaContent className="px-0 pb-0">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<Pen className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-2 font-medium">
							{t("Shakl ma'lumotlarini o'zgartirish")}&#x1F4CC;
						</CredenzaTitle>
					</CredenzaHeader>
					<EditFormContent result={result} setOpen={setOpen} />
				</CredenzaContent>
			</Credenza>
		</Form>
	);
};
