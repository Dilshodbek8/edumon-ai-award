import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TAddOnsDto } from '@esm-front/shared/types';
import {
	formatDateLocal,
	formatNumberWithSpace,
} from '@esm-front/shared/utils';
import { Edit, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface IAddOnsColumns {
	readonly handleEdit: (model: TAddOnsDto) => void;
	readonly handleDelete: (model: TAddOnsDto) => void;
}

export default function addOnsColumns({
	handleEdit,
	handleDelete,
}: IAddOnsColumns) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const inlineActions: DataTableAction<TAddOnsDto>[] = [
		{
			label: t('Tahrirlash'),
			icon: Edit,
			onClick: (row) => handleEdit(row),
			variant: 'default',
		},
		{
			label: t('O‘chirish'),
			icon: Trash2,
			onClick: (row) => handleDelete(row),
			variant: 'destructive',
		},
	];

	const cols: ExtendedColumnDef<TAddOnsDto, string>[] = [
		{
			accessorKey: 'name_uz',
			header: t('Nomi'),
			cellId: '0',
			width: 200,
			cell: ({ row }) => {
				return (
					<EllipsesText name={translate(row.original, 'name')} className="text-sm" />
				);
			},
		},
		{
			header: t('Izoh'),
			cell: ({ row }) => {
				if (!translate(row.original, 'description')) return <MinusIcon />;
				return (
					<EllipsesText
						name={translate(row.original, 'description')}
						className="text-sm"
					/>
				);
			},
			width: 300,
			cellId: '1',
		},
		{
			accessorKey: 'price',
			header: t('Narxi'),
			cellId: '2',
			width: 200,
			cell: ({ row }) => {
				return (
					<p className="text-sm">
						{formatNumberWithSpace(row.original.price)} {t("so'm")}
					</p>
				);
			},
		},
		{
			accessorKey: 'currency_id',
			header: t('Valyuta'),
			cellId: '3',
			width: 200,
		},
		{
			accessorKey: 'quantity',
			header: t('Miqdori'),
			cellId: '4',
			width: 200,
			cell: ({ row }) => {
				return (
					<p className="text-sm">{formatNumberWithSpace(row.original.quantity)}</p>
				);
			},
		},
		{
			accessorKey: 'billing_interval',
			header: t('Foydalanish davri'),
			cellId: '5',
			width: 200,
			cell: ({ row }) => {
				return <p className="text-sm">{row.original.billing_interval}</p>;
			},
		},
		{
			accessorKey: 'is_recurring',
			header: () => {
				return (
					<div className="flex items-start gap-3 flex-col">
						<p className="text-sm">{t('Takroriy xizmat (faollashtirilganmi)')}</p>
					</div>
				);
			},
			cellId: '6',
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<p className="text-sm font-mono">
						{row.original.is_recurring ? t('Ha') : t('Yoq')}
					</p>
				);
			},
			width: 200,
		},
		{
			accessorKey: 'usage_type_id',
			header: t('Foydalanish turi'),
			cellId: '7',
			width: 200,
			cell: ({ row }) => {
				return (
					<p className="text-sm">
						{translate(row.original.usage_type, 'description')}
					</p>
				);
			},
		},

		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '8',
			width: 200,
			cell: ({ row }) => {
				return (
					<p className="text-sm">
						{formatDateLocal(row?.original?.created_at as string)}
					</p>
				);
			},
		},

		{
			header: t('Amallar'),
			cellId: '9',
			width: 130,
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return cols;
}
