import { useAutoCoinTypeControllerGetResource } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { Button, DataTable, Form, Pagination } from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { AutoCoinTypeType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import ActDialog from './components/act-dialog';
import { AutoCoinTypeHeader } from './components/act-header';
import { autoCoinTypeTableColumns } from './components/act-table/act-table-columns';
import { type AutoCoinFormSchemaType, autoCoinTypeFormSchema } from './schema';

export default function AutoCoinType() {
	const { page, take } = usePagination();
	const { t } = useTranslation();

	const [open, setOpen] = useState(false);

	const { data, isLoading } = useAutoCoinTypeControllerGetResource<
		APIResponse<AutoCoinTypeType>
	>(
		{
			page,
			take,
		},
		{
			query: {
				queryKey: ['auto-coin-types', { page, take }],
			},
		},
	);

	const { columns } = autoCoinTypeTableColumns({ setOpen });

	const form = useForm<AutoCoinFormSchemaType>({
		resolver: zodResolver(autoCoinTypeFormSchema(t)),
		mode: 'onChange',
		defaultValues: {
			name_en: '',
			name_uz: '',
			name_ru: '',
			description_en: '',
			description_uz: '',
			description_ru: '',
		},
	});

	return (
		<Form {...form}>
			<AutoCoinTypeHeader total={data?.meta?.total!} setOpen={setOpen} />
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
					title: t('Avtomatik coin turi topilmadi'),
					subtitle: t('Avtomatik coin turi mavjud yaratilmagan'),
				}}
				columns={columns}
				data={data ? data?.data : []}
			/>

			<ActDialog open={open} setOpen={setOpen} />
			<Pagination total={data?.meta?.total} />
		</Form>
	);
}
