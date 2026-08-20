import { useDistrictControllerGetResource } from '@esm-front/shared';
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
import type { DistrictType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPinned } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import DistrictForm from './components/district-form';
import DistrictHeader from './components/district-header';
import { useDistrictTableColumns } from './hooks/useDistrictTableColumns';
import { type districtFormSchemaType, districtSchema } from './schema';

export default function District() {
	const [open, setOpen] = useState(false);

	const { page, take } = usePagination();
	const { data, isLoading } = useDistrictControllerGetResource<
		APIResponse<DistrictType>
	>(
		{ page, take },
		{
			query: {
				queryKey: ['catalog/district', { page, take }],
			},
		},
	);

	const [, setId] = useQueryState('id', parseAsString);

	const { columns } = useDistrictTableColumns({ setOpen });

	const { t } = useTranslation();

	const form = useForm<districtFormSchemaType>({
		resolver: zodResolver(districtSchema(t)),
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
				<DistrictHeader total={data?.meta?.total!} setOpen={setOpen} />
				<DataTable
					isLoading={isLoading}
					columns={columns}
					data={data?.data || []}
				/>
				<CredenzaContent className="px-0 pb-0">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<MapPinned />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t("Yangi tuman qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<DistrictForm close={setOpen} />
				</CredenzaContent>
			</Credenza>

			<Pagination total={data?.meta?.total || 0} />
		</Form>
	);
}
