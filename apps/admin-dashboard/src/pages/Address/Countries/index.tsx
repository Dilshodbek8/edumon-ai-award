import { useCountryControllerGetResource } from '@esm-front/shared';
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
import type { CountryType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Globe } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import CountryForm from './components/country-form';
import { CountryHeader } from './components/country-header';
import { countryTableColumns } from './components/country-table/country-table-columns';
import { type CountryFormSchemaType, countryFormSchema } from './schema';

export default function Country() {
	const [open, setOpen] = useState(false);
	const { page, take } = usePagination();
	const { data, isLoading } = useCountryControllerGetResource<
		APIResponse<CountryType>
	>(
		{ page, take },
		{
			query: {
				queryKey: ['catalog/country', { page, take }],
			},
		},
	);
	const [, setId] = useQueryState('id', parseAsString);

	const { columns } = countryTableColumns({ setOpen });

	const { t } = useTranslation();
	const form = useForm<CountryFormSchemaType>({
		resolver: zodResolver(countryFormSchema(t)),
		mode: 'onChange',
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
			<Credenza open={open} onOpenChange={(open) => handleStateChange(open)}>
				<CountryHeader total={data?.meta?.total!} setOpen={setOpen} />
				<DataTable
					columns={columns}
					isLoading={isLoading}
					data={data ? data.data : []}
				/>

				<CredenzaContent className="px-0 pb-0">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<Globe />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t("Yangi davlat qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<CountryForm close={setOpen} />
				</CredenzaContent>
			</Credenza>

			<Pagination total={data?.meta?.total || 0} />
		</Form>
	);
}
