import { parseAsString, useQueryState } from 'nuqs';
import { useCurrencyControllerGetResource } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	Pagination,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { CurrencyEnums } from '@esm-front/shared/enum';
import type { CurrencyEntity } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Banknote, MapIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { currencyTableColumns } from './components/currency-cols';
import CurrencyForm from './components/currency-form';
import CurrencyHeader from './components/currency-header';
import createCurrencySchema, { type CurrencySchema } from './schema';

export default function Currency() {
	const { page, take } = usePagination();
	const { t } = useTranslation();

	const [open, setOpen] = useState(false);

	const [, setCurrencyCode] = useQueryState('currencyCode', parseAsString);

	const { data, isLoading } = useCurrencyControllerGetResource<
		APIResponse<CurrencyEntity>
	>(
		{
			page,
			take,
		},
		{
			query: {
				queryKey: ['/catalog/currency', { page, take }],
			},
		},
	);

	const { columns } = currencyTableColumns({ setOpen });

	const form = useForm<CurrencySchema>({
		resolver: zodResolver(createCurrencySchema(t)),
		mode: 'onChange',
		defaultValues: {
			conversion_rate: undefined,
			currency_code: CurrencyEnums.UZS,
			currency_name_en: '',
			currency_name_ru: '',
			currency_name_uz: '',
			minimal_currency_pair_name_en: '',
			minimal_currency_pair_name_ru: '',
			minimal_currency_pair_name_uz: '',
		},
	});

	const { isDirty } = form.formState;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setCurrencyCode(null);
			setOpen(modalState);
			form.reset();
		},
	});

	return (
		<Form {...form}>
			<Credenza open={open} onOpenChange={(open) => handleStateChange(open)}>
				<CurrencyHeader total={data?.meta?.total! || 0} setOpen={setOpen} />
				<DataTable
					isLoading={isLoading}
					empty={{
						icon: (
							<Button
								variant="outline"
								size="icon"
								className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
							>
								<MapIcon className="h-6 w-6" />
							</Button>
						),
						title: t("Valyutalar ro'yhati topilmadi"),
						subtitle: t("Siz hali valyuta qo'shmagansiz"),
					}}
					columns={columns}
					data={data ? data?.data : []}
				/>
				<CredenzaContent className="px-0 pb-0 w-full xl:max-w-xl max-w-full">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<Banknote />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t("Valyuta qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<CurrencyForm setOpen={setOpen} />
				</CredenzaContent>
			</Credenza>

			<Pagination total={data?.meta?.total || 0} />
		</Form>
	);
}
