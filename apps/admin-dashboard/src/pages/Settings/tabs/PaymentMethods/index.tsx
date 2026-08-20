import { parseAsString, useQueryState } from 'nuqs';
import {
	CreatorType,
	usePaymentMethodControllerFindAll,
} from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { PaymentMethodType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { WalletCards } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { paymentMethodsColumns } from './components/pay-method-table/pay-method-table-columns';
import PaymentMethodsForm from './components/payment-form';
import { PaymentMethodHeader } from './components/payment-methods-header';
import { paymentMethodsSchema, type PaymentMethodsSchemaType } from './schema';

export default function PaymentMethods() {
	const [open, setOpen] = useState(false);

	const { data, isLoading } = usePaymentMethodControllerFindAll<
		PaymentMethodType[]
	>(
		{
			creator_type: CreatorType.ADMINISTRATION,
		},
		{
			query: {
				queryKey: ['payment-methods'],
			},
		},
	);

	const [, setId] = useQueryState('id', parseAsString);
	const { t } = useTranslation();
	const { columns } = paymentMethodsColumns({ setOpen });

	const form = useForm<PaymentMethodsSchemaType>({
		resolver: zodResolver(paymentMethodsSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name_en: '',
			name_uz: '',
			name_ru: '',
			creator_type: CreatorType.ADMINISTRATION,
		},
	});

	const { isDirty } = form.formState;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setOpen(modalState);
			form.reset();
		},
	});

	return (
		<Form {...form}>
			<PaymentMethodHeader total={data?.length!} setOpen={setOpen} />
			<DataTable isLoading={isLoading} columns={columns} data={data ? data : []} />
			<Credenza open={open} onOpenChange={handleStateChange}>
				<CredenzaContent className="px-0 pb-0">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<WalletCards />
						</Button>
						<CredenzaTitle className="font-medium">
							{t("Yangi to'lov turini qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<PaymentMethodsForm close={setOpen} />
				</CredenzaContent>
			</Credenza>
		</Form>
	);
}
