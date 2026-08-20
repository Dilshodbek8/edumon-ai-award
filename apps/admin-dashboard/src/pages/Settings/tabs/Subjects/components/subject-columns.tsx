import { useTranslationHook } from '@esm-front/shared/hooks';
import type { SubjectResponseDto } from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { formatDateLocal } from '@esm-front/shared/utils';
import { Edit, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ISubjectColumns {
	readonly handleEdit: (model: SubjectResponseDto) => void;
	readonly handleDelete: (model: SubjectResponseDto) => void;
}

export default function subjectColumns({
	handleEdit,
	handleDelete,
}: ISubjectColumns) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const inlineActions: DataTableAction<SubjectResponseDto>[] = [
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

	const cols: ExtendedColumnDef<SubjectResponseDto, string>[] = [
		{
			accessorKey: 'name_uz',
			header: t('Mavzu nomi'),
			cellId: '0',
			width: 200,
			cell: ({ row }) => {
				return (
					<EllipsesText name={translate(row.original, 'name')} className="text-sm" />
				);
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '3',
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
			cellId: '4',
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
