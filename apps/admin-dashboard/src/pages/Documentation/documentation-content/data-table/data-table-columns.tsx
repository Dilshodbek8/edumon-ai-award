import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { DocsContent } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { EditIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly onEditClick: (id: string) => void;
	readonly onDeleteClick: (id: string) => void;
}

export default function documentationContentDataTableColumns(props: Props) {
	const { translate } = useTranslationHook();
	const { t } = useTranslation();

	const inlineActions: DataTableAction<DocsContent>[] = [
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

	const columns: ExtendedColumnDef<DocsContent, string>[] = [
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
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '1',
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
			accessorKey: 'published_at',
			header: t('Published at'),
			cellId: '2',
			width: 150,
			cell: ({ row }) => {
				return (
					<span className="text-foreground">
						{formatDateLocal(row.original.published_at)}
					</span>
				);
			},
		},

		{
			accessorKey: 'menu',
			header: t('Linked menu'),
			cellId: '3',
			width: 200,
			cell: ({ row }) => {
				return (
					<span className="text-foreground">
						{translate(row.original.menu, 'title')}
					</span>
				);
			},
		},

		{
			accessorKey: 'actions',
			header: t('Amallar'),
			cellId: '4',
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
