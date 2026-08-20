import type { PaymentMethodType } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';

import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';

import { useTranslationHook } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';

import { Edit, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useDeletePaymentMethod } from '../../hooks/useDeletePaymentMethod';

interface Props {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function paymentMethodsColumns({ setOpen }: Props) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const { handleDeletePaymentMethods } = useDeletePaymentMethod();

	const [, setId] = useQueryState('id', parseAsString);

	function handleEditPaymentMethods(id: number) {
		setId(String(id));
		setOpen(true);
	}

	const inlineActions: DataTableAction<PaymentMethodType>[] = [
		{
			label: t('Tahrirlash'),
			icon: Edit,
			onClick: (row) => handleEditPaymentMethods(row?.id),
			variant: 'default',
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			onClick: (row) => handleDeletePaymentMethods(row?.id.toString()),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<PaymentMethodType, string>[] = [
		{
			accessorKey: 'order',
			header: 'Nº',
			cellId: '0',
			width: 20,
			fixed: 'left',
			cell: ({ row }) => {
				return row.index + 1;
			},
		},
		{
			accessorKey: 'name_uz',
			header: t('Nomi'),
			cellId: '1',
			width: 300,
			cell: ({ row }) => {
				return <p>{translate(row?.original, 'name')}</p>;
			},
		},

		{
			header: t('Amallar'),
			id: 'actions',
			cellId: '2',
			width: 100,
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
