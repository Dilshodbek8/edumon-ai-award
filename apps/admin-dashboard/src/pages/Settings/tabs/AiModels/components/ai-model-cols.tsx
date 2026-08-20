import { useTranslationHook } from '@esm-front/shared/hooks';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { AIModelType } from '@esm-front/shared/types';
import { formatDateLocal } from '@esm-front/shared/utils';
import { Edit, MinusIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface IAIModelColumns {
	readonly handleEdit: (model: AIModelType) => void;
	readonly handleDelete: (model: AIModelType) => void;
}

export default function aiModelColumns({
	handleEdit,
	handleDelete,
}: IAIModelColumns) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const inlineActions: DataTableAction<AIModelType>[] = [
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

	// Render a numeric (cost/percent) cell, showing 0 rather than blank.
	const numCell = (value: number | undefined, suffix = '') => (
		<p className="text-sm">{`${value ?? 0}${suffix}`}</p>
	);

	const cols: ExtendedColumnDef<AIModelType, string>[] = [
		{
			accessorKey: 'model_name',
			header: t('Model nomi'),
			cellId: '0',
			width: 180,
			fixed: 'left',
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
			width: 260,
			cellId: '1',
		},
		{
			accessorKey: 'model_version',
			header: t('Model versiyasi'),
			cellId: '2',
			width: 170,
		},
		{
			accessorKey: 'provider',
			header: t('Provayder'),
			cellId: '3',
			width: 130,
			cell: ({ row }) => {
				return <p className="text-sm">{row?.original?.provider}</p>;
			},
		},
		{
			accessorKey: 'can_generate_image',
			header: t('Rasm yarata oladi'),
			cellId: '4',
			width: 150,
			cell: ({ row }) => (
				<p className="text-sm">
					{row?.original?.can_generate_image ? t('Ha') : t('Yoq')}
				</p>
			),
		},
		{
			accessorKey: 'supports_tts',
			header: t('Ovozli (TTS) model'),
			cellId: '14',
			width: 150,
			cell: ({ row }) => (
				<p className="text-sm">
					{row?.original?.supports_tts ? t('Ha') : t('Yoq')}
				</p>
			),
		},
		{
			accessorKey: 'input_token_cost_for_1_million_tokens',
			header: t('Input token narxi (1 million token uchun)'),
			cellId: '5',
			width: 170,
			cell: ({ row }) =>
				numCell(row?.original?.input_token_cost_for_1_million_tokens, ' $'),
		},
		{
			accessorKey: 'output_token_cost_for_1_million_tokens',
			header: t('Output token narxi (1 million token uchun)'),
			cellId: '6',
			width: 170,
			cell: ({ row }) =>
				numCell(row?.original?.output_token_cost_for_1_million_tokens, ' $'),
		},
		{
			accessorKey: 'tax_percent',
			header: t('Soliq (%)'),
			cellId: '7',
			width: 110,
			cell: ({ row }) => numCell(row?.original?.tax_percent, '%'),
		},
		{
			accessorKey: 'profit_percent',
			header: t('Foyda (%)'),
			cellId: '8',
			width: 110,
			cell: ({ row }) => numCell(row?.original?.profit_percent, '%'),
		},
		{
			accessorKey: 'tts_cost_for_1_million_chars',
			header: t('TTS narxi (1M belgi uchun, USD)'),
			cellId: '9',
			width: 160,
			cell: ({ row }) =>
				numCell(row?.original?.tts_cost_for_1_million_chars, ' $'),
		},
		{
			accessorKey: 'stt_cost_for_1_minute',
			header: t('STT narxi (1 daqiqa uchun, USD)'),
			cellId: '10',
			width: 160,
			cell: ({ row }) => numCell(row?.original?.stt_cost_for_1_minute, ' $'),
		},
		{
			accessorKey: 'is_default',
			header: t('Standart modelmi?'),
			cellId: '11',
			width: 150,
			cell: ({ row }) => {
				return (
					<p className="text-sm">{row?.original?.is_default ? t('Ha') : t('Yoq')}</p>
				);
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '12',
			width: 150,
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
			cellId: '13',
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
