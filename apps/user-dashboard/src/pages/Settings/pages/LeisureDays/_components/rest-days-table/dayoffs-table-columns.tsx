import { PermissionAction, PermissionType } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { RestDayType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import PermissionChecker from '@user-dashboard/components/permission-handler/permissionChecker';
import { EditIcon, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeleteDayOffs } from '../../_hooks/useDeleteDayOffs';

type DayOffsColumnsType = {
	setOpen: Dispatch<SetStateAction<boolean>>;
};

function DayOffColumns(props: DayOffsColumnsType) {
	const { setOpen } = props;
	const { page, take } = usePagination();
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);

	const { delDayoffs } = useDeleteDayOffs();

	const editDayoffs = (id: string) => {
		setId(id);
		setOpen(true);
	};

	const canUpdateHoliday = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.HOLIDAY,
	});
	const canDeleteHoliday = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.HOLIDAY,
	});

	const inlineActions: DataTableAction<RestDayType>[] = [
		...(canUpdateHoliday
			? [
					{
						icon: EditIcon,
						label: t('Tahrirlash'),
						onClick: (row: RestDayType) => editDayoffs(row.id),
					},
				]
			: []),
		...(canDeleteHoliday
			? [
					{
						icon: Trash2,
						label: t("O'chirish"),
						variant: 'destructive' as const,
						onClick: (row: RestDayType) => delDayoffs(row?.id),
					},
				]
			: []),
	];

	// Columns
	const columns: ExtendedColumnDef<RestDayType, string>[] = [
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
			header: t('Nomi'),
			cell: ({ row }) => {
				return <EllipsesText name={row?.original?.description} />;
			},
			width: 350,
			cellId: '1',
		},
		{
			accessorKey: 'from_date',
			header: t('Dan'),
			cell: ({ row }) => formatDateLocal(row?.original?.from_date),
			width: 200,
			cellId: '2',
		},
		{
			accessorKey: 'to_date',
			header: t('Gacha'),
			cell: ({ row }) => formatDateLocal(row?.original?.to_date),
			width: 200,
			cellId: '3',
		},

		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			width: 100,
			cellId: '4',
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return { columns };
}

export default DayOffColumns;
