import { useCityControllerGetResource } from '@esm-front/shared';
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
import type { CityType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { MapIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import CityForm from './_components/city-form';
import { CityHeader } from './_components/city-header';
import { cityTableColumns } from './_components/city-table/city-table-columns';
import { type CityFormSchemaType, cityFormSchema } from './schema';

export default function City() {
	const { t } = useTranslation();

	const [open, setOpen] = useState(false);

	const [, setId] = useQueryState('id', parseAsString);

	const { page, take } = usePagination();

	const { data, isLoading, error } = useCityControllerGetResource<
		APIResponse<CityType>
	>(
		{
			page,
			take,
		},
		{
			query: {
				queryKey: ['catalog/city', { page, take }],
			},
		},
	);

	const { columns } = cityTableColumns({ setOpen });

	const form = useForm<CityFormSchemaType>({
		resolver: zodResolver(cityFormSchema(t)),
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

	if (error instanceof AxiosError) {
		throw new Error(error.response?.data.message);
	}

	return (
		<Form {...form}>
			<Credenza open={open} onOpenChange={(open) => handleStateChange(open)}>
				<CityHeader total={data?.data.length || 0} setOpen={setOpen} />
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
						title: t('Shahar topilmadi'),
						subtitle: t('Shaharlar mavjudemas'),
					}}
					columns={columns}
					data={data ? data?.data : []}
				/>
				<CredenzaContent className="px-0 pb-0">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<MapIcon />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t(`Yangi shahar qo'shish`)}
						</CredenzaTitle>
					</CredenzaHeader>
					<CityForm close={setOpen} />
				</CredenzaContent>
			</Credenza>

			<Pagination total={data?.meta.total || 0} />
		</Form>
	);
}
