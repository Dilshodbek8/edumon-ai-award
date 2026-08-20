import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	DataTableActions,
	type DataTableAction,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { GroupPaymentType } from '@esm-front/shared/types';
import { Edit } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly updateGroupPayment: (id: number) => void;
}

export function groupPaymentTypeCols({ updateGroupPayment }: Props) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const inlineActions: DataTableAction<GroupPaymentType>[] = [
		{
			label: t('Tahrirlash'),
			icon: Edit,
			onClick: (row) => updateGroupPayment(row?.id),
			variant: 'default',
		},
	];

	const columns: ExtendedColumnDef<GroupPaymentType, string>[] = [
		{
			accessorKey: 'name_uz',
			header: t('Nomi'),
			cellId: '0',
			cell: ({ row }) => {
				return <p className="text-sm">{translate(row?.original, 'name')}</p>;
			},
			width: 300,
		},

		{
			header: t('Amallar'),
			id: 'actions',
			cellId: '1',
			width: 100,
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return { columns };
}
