import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	DataTableColumnHeader,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { DocsMenu } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { EditIcon, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly onEditClick: (menuid: string) => void;
	readonly onDeleteClick: (menuid: string) => void;
}

export default function documentationDataTableColumns(props: Props) {
	const { translate } = useTranslationHook();
	const { t } = useTranslation();

	const inlineActions: DataTableAction<DocsMenu>[] = [
		{
			label: t('Tahrirlash'),
			icon: EditIcon,
			onClick: (row) => props.onEditClick(row.id),
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			onClick: (row) => props.onDeleteClick(row.id),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<DocsMenu, string>[] = [
		{
			accessorKey: 'title_uz',
			header: t('Nomi'),
			cellId: '0',
			width: 200,
			cell: ({ row }) => {
				return (
					<span className="text-foreground">{translate(row.original, 'title')}</span>
				);
			},
		},
		{
			accessorKey: 'type',
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title={t('Turi')} />
			),
			cellId: '1',
			width: 200,
		},
		{
			accessorKey: 'slug',
			header: t('URL manzili'),
			cellId: '2',
			width: 200,
			cell: ({ row }) => {
				if (row.original.slug) {
					return <span className="text-foreground">{row.original.slug}</span>;
				}
				return <MinusIcon />;
			},
		},
		{
			accessorKey: 'parent_id',
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title={t('Ota elementi')} />
			),
			cellId: '3',
			width: 180,
			cell: ({ row }) => {
				const parentElementName = translate(row.original.parent, 'title');
				if (parentElementName) {
					return <span className="text-foreground">{parentElementName}</span>;
				}
				return <MinusIcon />;
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '4',
			width: 150,
			cell: ({ row }) => {
				return (
					<span className="text-foreground">
						{formatDateLocal(row.original.created_at)}
					</span>
				);
			},
		},
		{
			accessorKey: 'order',
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title={t('Tartib raqami')} />
			),
			cellId: '5',
			width: 150,
		},
		{
			accessorKey: 'actions',
			header: t('Amallar'),
			cellId: '6',
			width: 100,
			enableSorting: false,
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return columns;
}
