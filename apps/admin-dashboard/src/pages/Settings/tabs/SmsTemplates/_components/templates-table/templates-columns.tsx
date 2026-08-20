import { usePagination } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TemplatesType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { Edit, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useDeleteTemplate } from '../../_hooks/useDeleteTemplate';

export function templatesColumns() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { handleDeleteTemplate } = useDeleteTemplate();

	const { take, page } = usePagination();

	const inlineActions: DataTableAction<TemplatesType>[] = [
		{
			label: t('Tahrirlash'),
			icon: Edit,
			onClick: (row) => navigate(`/settings/sms-templates/create/?id=${row.id}`),
			variant: 'default',
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			onClick: (row) => handleDeleteTemplate(row.id),
			variant: 'destructive',
		},
	];

	const columns: ExtendedColumnDef<TemplatesType, string>[] = [
		{
			accessorKey: 'order',
			header: 'Nº',
			cellId: '0',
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
			accessorKey: 'template_text',
			header: t('Shablon matni'),
			cellId: '1',
			width: 300,
			cell: ({ row }) => {
				return (
					<EllipsesText
						side="bottom"
						align="center"
						name={row?.original?.template_text}
					/>
				);
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			width: 100,
			cellId: '2',
			cell: ({ row }) => {
				return <span>{formatDateLocal(row.original.created_at)}</span>;
			},
		},
		{
			accessorKey: 'full_text_for_provider_moderation',
			header: t('Provayder moderatsiyasi'),
			width: 200,
			cellId: '3',
			cell: ({ row }) => {
				return row.original.full_text_for_provider_moderation ? (
					<EllipsesText
						className="max-w-72 text-sm"
						name={row?.original?.full_text_for_provider_moderation}
						side="bottom"
						align="center"
					/>
				) : (
					<MinusIcon />
				);
			},
		},
		{
			accessorKey: 'sms_template_type',
			header: t('Shablon turi'),
			cellId: '4',
			width: 100,
		},
		{
			header: t('Amallar'),
			id: 'actions',
			width: 100,
			cellId: '5',
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return { columns };
}
