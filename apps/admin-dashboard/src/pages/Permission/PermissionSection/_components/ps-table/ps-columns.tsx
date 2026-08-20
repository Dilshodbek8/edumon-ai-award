import { useTranslationHook } from '@esm-front/shared/hooks';
import type { PermissionEntity } from '@esm-front/shared';
import { type DataTableAction, DataTableActions } from '@esm-front/shared-ui';
import { scopeOptions } from '@esm-front/shared/variables';
import type { ColumnDef } from '@tanstack/react-table';
import { EditIcon, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly handleUpdatePermissionSection: (id: string) => void;
	readonly handleDeletePermissionSection: (id: string) => void;
}

export function permissionSectionColumns({
	handleDeletePermissionSection,
	handleUpdatePermissionSection,
}: Props) {
	const { t } = useTranslation();
	const { translate } = useTranslationHook();

	const scope = scopeOptions(t);

	const inlineActions: DataTableAction<PermissionEntity>[] = [
		{
			label: t('Tahrirlash'),
			icon: EditIcon,
			onClick: (row) => {
				handleUpdatePermissionSection(row.id);
			},
		},
		{
			label: t("O'chirish"),
			icon: Trash2,
			variant: 'destructive',
			onClick: (row) => {
				handleDeletePermissionSection(row.id);
			},
		},
	];

	const cols: ColumnDef<PermissionEntity>[] = [
		{
			accessorKey: 'name_uz',
			header: t('Nomi'),
			cell: ({ row }) => {
				return (
					<p className="w-full max-w-md truncate">
						{translate(row?.original, 'name')}
					</p>
				);
			},
		},
		{
			accessorKey: 'scope',
			header: t('Qamrovi'),
			cell: ({ row }) => {
				return scope.find((x) => x.value === row?.original?.scope)!.label;
			},
		},
		{
			header: t('Amallar'),
			id: 'actions',
			cell: ({ row }) => {
				return (
					<DataTableActions actions={inlineActions} row={row} variant="inline" />
				);
			},
		},
	];

	return cols;
}
