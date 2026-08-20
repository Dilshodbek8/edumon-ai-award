import { SmsTemplateType } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Badge,
	cn,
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
import { CalendarIcon, EditIcon, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { smsTemplateTypes } from '../../../../constants';
import { useDeleteTemplate } from '../../_hooks/useDeleteTemplate';

const templateTypeBadgeStyles: Record<string, string> = {
	[SmsTemplateType.GROUP]:
		'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/40 dark:text-blue-300',
	[SmsTemplateType.STUDENT]:
		'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
	[SmsTemplateType.STAFF]:
		'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
	[SmsTemplateType.LEAD]:
		'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/40 dark:text-violet-300',
};

export function templatesColumns() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { handleDeleteTemplate } = useDeleteTemplate();

	const { take, page } = usePagination();
	const smsTemplateTypesList = smsTemplateTypes(t);

	const inlineActions: DataTableAction<TemplatesType>[] = [
		{
			icon: EditIcon,
			label: t('Tahrirlash'),
			onClick: (row) =>
				navigate(`/settings/client-sms/sms-templates/create/?id=${row.id}`),
		},
		{
			icon: Trash2,
			label: t("O'chirish"),
			variant: 'destructive',
			onClick: (row) => handleDeleteTemplate(row?.id),
		},
	];

	const columns: ExtendedColumnDef<TemplatesType, string>[] = [
		{
			accessorKey: 'order',
			header: 'Nº',
			cellId: '0',
			width: 30,
			cell: ({ row }) => {
				return (
					<span className="text-muted-foreground tabular-nums">
						{calculatePaginatedRowIndex({
							rowIndex: row?.index,
							take,
							page,
						})}
					</span>
				);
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
						tooltipClassName="lg:max-w-sm"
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
				return (
					<span className="inline-flex items-center gap-1.5 text-muted-foreground">
						<CalendarIcon className="h-3.5 w-3.5" />
						{formatDateLocal(row.original.created_at)}
					</span>
				);
			},
		},
		{
			accessorKey: 'full_text_for_provider_moderation',
			header: t('Provayder moderatsiyasi'),
			width: 300,
			cellId: '3',
			cell: ({ row }) => {
				if (!row.original.full_text_for_provider_moderation) {
					return (
						<span className="text-muted-foreground/50">
							<MinusIcon className="h-4 w-4" />
						</span>
					);
				}
				return (
					<EllipsesText name={row?.original?.full_text_for_provider_moderation} />
				);
			},
		},
		{
			accessorKey: 'sms_template_type',
			header: t('Shablon turi'),
			cellId: '4',
			width: 120,
			cell: ({ row }) => {
				const typeStyle =
					templateTypeBadgeStyles[row.original.sms_template_type] || '';
				return (
					<Badge variant="outline" className={cn('font-medium', typeStyle)}>
						{
							smsTemplateTypesList.find(
								(item) => item.value === row.original.sms_template_type,
							)?.label
						}
					</Badge>
				);
			},
		},
		{
			header: () => <span className="block text-center">{t('Amallar')}</span>,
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
