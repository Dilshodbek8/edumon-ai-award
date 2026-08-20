import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TPlanFeatures } from '@esm-front/shared/types';
import { EditIcon, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeletePlanFeatures } from './useDeletePlanFeatures';

interface Props {
	setActions: SetPageActions;
}

export function usePlanFeaturesColumns({ setActions }: Props) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();
	const [, setId] = useQueryState('id', parseAsString);
	const { handleDeletePlanFeatures } = useDeletePlanFeatures();

	const inlineActions: DataTableAction<TPlanFeatures>[] = [
		{
			label: t('Tahrirlash'),
			icon: EditIcon,
			onClick: (row) => {
				setActions({ isOpen: true, type: 'update' });
				setId(row.id);
			},
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			variant: 'destructive',
			onClick: (row) => {
				handleDeletePlanFeatures(row.id);
			},
		},
	];

	const columns: ExtendedColumnDef<TPlanFeatures, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 20,
			cell: ({ row }) => row.index + 1,
		},
		{
			accessorKey: 'name_uz',
			header: t('Nomi'),
			cellId: '1',
			width: 200,
			cell: ({ row }) => <p>{translate(row.original, 'name')}</p>,
		},
		{
			accessorKey: 'description_uz',
			header: t('Izoh'),
			cellId: '2',
			width: 200,
			cell: ({ row }) => {
				if (!translate(row.original, 'description')) return <MinusIcon />;
				return <p>{translate(row.original, 'description')}</p>;
			},
		},
		{
			accessorKey: 'type',
			header: t('Turi'),
			cellId: '3',
			width: 150,
			cell: ({ row }) => <p>{row.original.type ?? <MinusIcon />}</p>,
		},
		{
			accessorKey: 'actions',
			header: t('Amallar'),
			cellId: '4',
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
