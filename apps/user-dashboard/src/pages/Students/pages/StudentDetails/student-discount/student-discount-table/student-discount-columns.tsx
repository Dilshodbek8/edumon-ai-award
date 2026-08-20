import { usePagination } from '@esm-front/shared/hooks';
import { EllipsesText, type ExtendedColumnDef } from '@esm-front/shared-ui';
import type { TStudentDiscountResult } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { useTranslation } from 'react-i18next';

export function StudentDisCountColumns() {
	const { t } = useTranslation();

	const { take, page } = usePagination();

	const columns: ExtendedColumnDef<TStudentDiscountResult, string[]>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) => {
				return calculatePaginatedRowIndex({
					rowIndex: row?.index,
					take,
					page,
				});
			},
		},
		{
			accessorKey: 'description',
			header: t('Sabab'),
			cellId: '1',
			width: 300,
			cell: ({ row }) => {
				return <EllipsesText name={row?.original?.description} />;
			},
		},
		{
			accessorKey: 'real_price',
			header: t('Asl narxi'),
			cellId: '2',
			width: 200,
			cell: ({ row }) => {
				return (
					<p>
						{formatNumberWithSpace(row?.original?.real_price)} {t('sum')}
					</p>
				);
			},
		},
		{
			accessorKey: 'discount_price',
			header: t('Chegirma narxi'),
			cellId: '3',
			width: 200,
			cell: ({ row }) => {
				return (
					<p>
						{formatNumberWithSpace(row?.original?.discount_price)} {t('sum')}
					</p>
				);
			},
		},
		{
			accessorKey: 'from_date',
			cellId: '4',
			width: 120,
			header: t('Dan'),
			cell: ({ row }) => {
				const from_date = row?.original?.from_date;
				const formattedDate = formatDateLocal(from_date);
				return formattedDate;
			},
		},
		{
			accessorKey: 'to_date',
			header: t('Gacha'),
			cellId: '5',
			width: 120,
			cell: ({ row }) => {
				const to_date = row?.original?.to_date;
				const formattedDate = formatDateLocal(to_date);
				return formattedDate;
			},
		},
	];

	return {
		columns,
	};
}
