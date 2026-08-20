import type { LanguageResponseDto } from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { formatDateLocal } from '@esm-front/shared/utils';
import { Edit, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ILanguageColumns {
	readonly handleEdit: (model: LanguageResponseDto) => void;
	readonly handleDelete: (model: LanguageResponseDto) => void;
}

export default function languageColumns({
	handleEdit,
	handleDelete,
}: ILanguageColumns) {
	const { t, i18n } = useTranslation();

	// Get localized name based on current language
	const getLocalizedName = (row: LanguageResponseDto): string => {
		const lang = i18n.language;
		if (lang === 'ru') return row.name_ru;
		if (lang === 'en') return row.name_en;
		return row.name_uz; // Default to Uzbek
	};

	const inlineActions: DataTableAction<LanguageResponseDto>[] = [
		{
			icon: Edit,
			variant: 'default',
			onClick: (row) => handleEdit(row),
			label: t('Tahrirlash'),
		},
		{
			icon: Trash2,
			variant: 'destructive',
			onClick: (row) => handleDelete(row),
			label: t("O'chirish"),
		},
	];

	const cols: ExtendedColumnDef<LanguageResponseDto, string>[] = [
		{
			accessorKey: 'code',
			header: t('Til kodi'),
			cellId: '0',
			width: 120,
			cell: ({ row }) => {
				return (
					<span className="font-mono font-semibold uppercase">
						{row.original.code}
					</span>
				);
			},
		},
		{
			accessorKey: 'name_uz',
			header: t('Til nomi'),
			cellId: '1',
			width: 200,
			cell: ({ row }) => {
				return (
					<EllipsesText name={getLocalizedName(row.original)} className="text-sm" />
				);
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '2',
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
			cellId: '3',
			width: 130,
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return cols;
}
