import { useLeadBoardControllerGetArchiveedLeadList } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	DataTable,
	EllipsesText,
	type ExtendedColumnDef,
	Pagination,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { EntType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { KanbanSquareDashed, MinusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import useUserStore from '../../../../../../store/useUserDataStore';
import { ConversionStatusBadge } from './conversion-status-badge';
import { MobileArchivedCard } from './mobile-archived-card';
import UnArchiveLead from './unarchive-lead';

function ArchivedList() {
	const { t } = useTranslation();
	const { page, take } = usePagination();
	const { userData } = useUserStore();

	const archivedListsQueryParams = {
		page,
		take,
		branch_id: userData?.active_branch_id as string,
	};

	const { data, isLoading } = useLeadBoardControllerGetArchiveedLeadList<
		APIResponse<EntType>
	>(archivedListsQueryParams, {
		query: {
			queryKey: ['archived-lists', archivedListsQueryParams],
		},
	});

	const columns: ExtendedColumnDef<EntType, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) =>
				calculatePaginatedRowIndex({ page, take, rowIndex: row?.index }),
		},
		{
			accessorKey: 'name ',
			cellId: '1',
			header: t('FIO'),
			cell: ({ row }) => {
				return (
					<EllipsesText
						name={`${row?.original?.name} ${row?.original?.surname}`}
						side="bottom"
						align="center"
					/>
				);
			},
			width: 260,
		},
		{
			cellId: '2',
			accessorKey: 'created_at',
			header: t('Sana'),
			cell: ({ row }) => {
				if (!row?.original?.created_at) return <MinusIcon />;
				return formatDateLocal(row?.original?.created_at);
			},
			width: 200,
		},
		{
			cellId: '3',
			accessorKey: 'phone_number',
			header: t('Tel'),
			cell: ({ row }) => {
				return (
					<p>{formatPhoneNumberIntl(row?.original?.phone_number as string)}</p>
				);
			},
			width: 240,
		},
		{
			cellId: '4',
			accessorKey: 'email',
			header: t('Email'),
			cell: ({ row }) => {
				if (!row?.original?.email) return <MinusIcon />;
				return row?.original?.email;
			},
			width: 250,
		},
		{
			cellId: '5',
			accessorKey: 'deleted_by',
			header: t('Tomonidan arxivlangan'),
			width: 240,
			cell: ({ row }) => {
				return (
					<p>
						{row?.original?.deleted_by?.first_name}&nbsp;
						{row?.original?.deleted_by?.last_name}
					</p>
				);
			},
		},
		{
			cellId: '6',
			accessorKey: 'conversion_status',
			header: t('Holati'),
			width: 200,
			cell: ({ row }) => <ConversionStatusBadge lead={row.original} />,
			fixed: 'right',
		},
		{
			cellId: '7',
			id: 'actions',
			width: 130,
			header: t('Amallar'),
			cell: ({ row }) => {
				// Converted leads are students now — backend rejects unarchiving them.
				if (row.original?.conversion_status === 'CONVERTED') return <MinusIcon />;
				return <UnArchiveLead lead={row.original} />;
			},
			fixed: 'right',
		},
	];

	return (
		<div className="mx-4 flex flex-col justify-around overflow-y-auto max-h-[calc(100vh-12rem)]">
			<DataTable
				columns={columns}
				data={data?.data || []}
				empty={{
					subtitle: t("Arxivlangan ma'lumotlar topilmadi"),
					title: t("Arxivlangan ma'lumotlar mavjud emas"),
					icon: (
						<Button
							variant="outline"
							size="icon"
							className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
						>
							<KanbanSquareDashed className="h-6 w-6" />
						</Button>
					),
				}}
				responsiveComponent={<MobileArchivedCard resource={data?.data || []} />}
				isLoading={isLoading}
			/>
			<Pagination total={data?.meta?.total || 0} />
		</div>
	);
}

export default ArchivedList;
