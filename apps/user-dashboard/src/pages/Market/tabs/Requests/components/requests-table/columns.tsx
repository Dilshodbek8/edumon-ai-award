import { usePagination } from '@esm-front/shared/hooks';
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TRequest } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { MoreHorizontalIcon, ShoppingBag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RequestsDetailsViewModal } from '../details-view-modal';
import { RequestsStatus } from '../requests-status';

export function useMarketRequestsColumns() {
	const { t } = useTranslation();
	const { page, take } = usePagination();

	const columns: ExtendedColumnDef<TRequest, string[]>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			fixed: 'left',
			cell: ({ row }) => {
				return calculatePaginatedRowIndex({
					rowIndex: row?.index,
					take,
					page,
				});
			},
		},
		{
			accessorKey: 'product',
			header: t("So'ralgan mahsulot"),
			cellId: '1',
			cell: ({ row }) => {
				return (
					<div className="flex items-center gap-2">
						<Avatar className="h-14 w-14">
							<AvatarImage
								src={row?.original?.product?.image?.url}
								alt="product"
								loading="lazy"
								className="h-full w-full object-cover"
							/>
							<AvatarFallback>
								<ShoppingBag />
							</AvatarFallback>
						</Avatar>
						<EllipsesText
							side="bottom"
							align="start"
							name={row?.original?.product?.title}
							className="max-w-xs"
						/>
					</div>
				);
			},
		},
		{
			accessorKey: 'student',
			header: t('Tomonidan'),
			cellId: '2',
			cell: ({ row }) => {
				return (
					<div>
						<p>
							{`${row?.original?.student?.first_name} ${row?.original?.student?.last_name}`}
						</p>
					</div>
				);
			},
		},
		{
			accessorKey: 'price',
			header: t('Narxi (coin)'),
			cellId: '3',
			cell: ({ row }) => {
				return (
					<div>{formatNumberWithSpace(row?.original?.product?.cost_coin)}</div>
				);
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '4',
			cell: ({ row }) => {
				return <p>{formatDateLocal(row?.original?.created_at)}</p>;
			},
		},
		{
			accessorKey: 'status',
			header: t('Holati'),
			cellId: '5',
			width: 200,
			fixed: 'right',
			cell: ({ row }) => {
				return <RequestsStatus status={row?.original?.status} />;
			},
		},
		{
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			id: 'actions',
			cellId: '6',
			width: 100,
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<div className="relative flex items-center justify-center">
						<MoreHorizontalIcon className="h-4 w-4 text-muted-foreground/40 transition-opacity duration-150 group-hover:opacity-0" />
						<div className="absolute inset-0 flex items-center justify-center gap-1.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
							<RequestsDetailsViewModal request={row?.original} />
						</div>
					</div>
				);
			},
		},
	];

	return {
		columns,
	};
}
