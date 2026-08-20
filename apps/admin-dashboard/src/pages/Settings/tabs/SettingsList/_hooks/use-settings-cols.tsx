import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TAdminTrationSettings } from '@esm-front/shared/types';
import { getDayOptions } from '@esm-front/shared/variables';
import { EditIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../store/use-settings-store';

interface Props {
	readonly setActions: SetPageActions;
}

export function useSettingsCols({ setActions }: Props) {
	const { t } = useTranslation();
	const setSettings = useSettingsStore((state) => state.saveSettingsToStore);

	const inlineActions: DataTableAction<TAdminTrationSettings>[] = [
		{
			label: t('Tahrirlash'),
			icon: EditIcon,
			onClick: (row) => {
				setActions({
					isOpen: true,
					type: 'update',
				});
				setSettings(row);
			},
		},
	];

	const cols: ExtendedColumnDef<TAdminTrationSettings, string>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) => {
				return row?.index + 1;
			},
		},

		{
			cellId: '1',
			accessorKey: 'work_start_time',
			header: t('Boshlanish ish vaqti'),
		},

		{
			cellId: '2',
			accessorKey: 'work_end_time',
			header: t('Tugash ish vaqti'),
		},

		{
			cellId: '3',
			header: t('Ish kunlari'),
			accessorKey: 'working_days',
			cell: ({ row }) => {
				return (
					<p>
						{row.original?.working_days
							.map((day) => getDayOptions(t).find((el) => el.value === day)?.label)
							.join(', ')}
					</p>
				);
			},
		},

		{
			cellId: '4',
			header: t('Amallar'),
			accessorKey: 'actions',
			cell: ({ row }) => {
				return (
					<DataTableActions actions={inlineActions} row={row} variant="inline" />
				);
			},
		},
	];
	return cols;
}
