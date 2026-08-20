import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TPlanUsageType } from '@esm-front/shared/types';
import { CheckIcon, EditIcon, MinusIcon, Trash2, XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeletePlanUsageType } from './useDeletePlanUsageType';

interface Props {
	setActions: SetPageActions;
}

export function usePlanUsageTypeColumns({ setActions }: Props) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();
	const [, setId] = useQueryState('id', parseAsString);
	const { handleDeletePlanUsageType } = useDeletePlanUsageType();

	function handleUpdate(usageTypeId: string) {
		setActions({ isOpen: true, type: 'update' });
		setId(usageTypeId);
	}

	const inlineActions: DataTableAction<TPlanUsageType>[] = [
		{
			label: t('Tahrirlash'),
			icon: EditIcon,
			onClick: (row) => {
				handleUpdate(row.id as string);
			},
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			variant: 'destructive',
			onClick: (row) => {
				handleDeletePlanUsageType(row.id as string);
			},
		},
	];

	const columns: ExtendedColumnDef<TPlanUsageType, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 20,
			cell: ({ row }) => row.index + 1,
		},
		{
			accessorKey: 'description_uz',
			header: t('Izoh'),
			cellId: '1',
			width: 200,
			cell: ({ row }) => {
				if (!translate(row?.original, 'description')) return <MinusIcon />;
				return <p>{translate(row?.original, 'description')}</p>;
			},
		},
		{
			accessorKey: 'measurement_unit_uz',
			header: t("O'lchov birligi"),
			cellId: '2',
			width: 150,
			cell: ({ row }) => {
				if (!translate(row?.original, 'measurement_unit')) return <MinusIcon />;
				return <p>{translate(row?.original, 'measurement_unit')}</p>;
			},
		},
		{
			accessorKey: 'usage_type',
			header: t('Foydalanish turi'),
			cellId: '3',
			width: 150,
			cell: ({ row }) => <p>{row.original.usage_type ?? <MinusIcon />}</p>,
		},
		{
			accessorKey: 'is_renewable',
			header: t('Yangilanadigan'),
			cellId: '4',
			width: 100,
			cell: ({ row }) =>
				row.original.is_renewable ? (
					<CheckIcon className="h-4 w-4 text-green-600" />
				) : (
					<XIcon className="h-4 w-4 text-destructive" />
				),
		},
		{
			accessorKey: 'actions',
			header: t('Amallar'),
			cellId: '5',
			width: 100,
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions actions={inlineActions} row={row} variant="inline" />
				);
			},
		},
	];
	return columns;
}
