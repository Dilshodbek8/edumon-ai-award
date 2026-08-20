import { usePagination } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	type DataTableAction,
	DataTableActions,
	DataTableColumnHeader,
	EllipsesText,
	type ExtendedColumnDef,
	StudentNameCell,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TStudentDiscountResult } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { EditIcon, MinusIcon, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDeleteGroupDiscount } from '../_hooks/useDeleteGroupDiscount';

type Props = {
	setActions: SetPageActions;
};

export function groupDiscountColumns({ setActions }: Props): {
	columns: ExtendedColumnDef<TStudentDiscountResult, string>[];
} {
	const { t } = useTranslation();

	const [, setId] = useQueryState('id', parseAsString);

	const { page, take } = usePagination();

	const { deleteGroupDiscountById } = useDeleteGroupDiscount({ setActions });

	const updateGroupDiscountById = (discountId: string) => {
		setId(discountId);
		setActions({ isOpen: true, type: 'update' });
	};

	const inlineActions: DataTableAction<TStudentDiscountResult>[] = [
		{
			icon: EditIcon,
			label: t('Tahrirlash'),
			onClick: (row) => updateGroupDiscountById(row.id),
		},
		{
			icon: Trash2Icon,
			label: t("O'chirish"),
			onClick: (row) => deleteGroupDiscountById(row.id),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<TStudentDiscountResult, string>[] = [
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
			cellId: '1',
			accessorKey: 'student',
			header: t('FIO'),
			width: 200,
			cell: ({ row }) => {
				const student = row?.original?.student;
				return (
					<StudentNameCell
						firstName={student?.first_name}
						lastName={student?.last_name}
					/>
				);
			},
		},
		{
			cellId: '2',
			accessorKey: 'real_price',
			header: t('Kurs narxi'),
			width: 200,
			cell: ({ row }) => {
				return (
					<p>
						{formatNumberWithSpace(row?.original?.real_price)} {t("so'm")}
					</p>
				);
			},
		},
		{
			cellId: '3',
			accessorKey: 'discount_price',
			header: t('Chegirmali narx'),
			width: 200,
			cell: ({ row }) => {
				return (
					<p>
						{formatNumberWithSpace(row?.original?.discount_price)} {t("so'm")}
					</p>
				);
			},
		},
		{
			cellId: '4',
			accessorKey: 'from_date',
			header: ({ column }) => {
				return <DataTableColumnHeader column={column} title={t('Dan')} />;
			},
			width: 200,
			cell: ({ row }) => {
				return <p>{formatDateLocal(row?.original?.from_date)}</p>;
			},
		},
		{
			cellId: '5',
			accessorKey: 'to_date',
			header: ({ column }) => {
				return <DataTableColumnHeader column={column} title={t('Gacha')} />;
			},
			width: 200,
			cell: ({ row }) => {
				return <p>{formatDateLocal(row?.original?.to_date)}</p>;
			},
		},
		{
			cellId: '6',
			accessorKey: 'description',
			header: t('Sabab'),
			width: 350,
			cell: ({ row }) => {
				if (!row?.original?.description) return <MinusIcon />;
				return (
					<EllipsesText
						side="bottom"
						align="center"
						name={row?.original?.description}
					/>
				);
			},
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			width: 100,
			cellId: '7',
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return {
		columns,
	};
}
