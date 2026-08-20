import type {
	CreateDynamicFieldDefinitionDtoType,
	DynamicFieldDefinitionControllerFindAllTargetEntity,
} from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import { formatDateLocal } from '@esm-front/shared/utils';
import {
	definitionTypeOptions,
	targetEntityOptions,
} from '@user-dashboard/components/dynamic-definition-fields/constants/definition-field-options';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '@user-dashboard/components/dynamic-definition-fields/dynamic-defination-field-form';
import { EditIcon, Trash2 } from 'lucide-react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly onDelete: (id: string) => void;
	readonly onEdit: (id: string) => void;
}

export default function dynamicDefinitionFieldsColumns({
	onDelete,
	onEdit,
}: Props): ExtendedColumnDef<
	DynamicFieldDefinitionControllerFindOneDtoType,
	string
>[] {
	const { t } = useTranslation();

	const foundTargetEntity = useCallback(
		(entity: DynamicFieldDefinitionControllerFindAllTargetEntity) => {
			return targetEntityOptions.find((option) => option.value === entity);
		},
		[],
	);

	const foundDefinitionType = useCallback(
		(type: CreateDynamicFieldDefinitionDtoType) => {
			return definitionTypeOptions.find((option) => option.value === type);
		},
		[],
	);

	const inlineActions: DataTableAction<DynamicFieldDefinitionControllerFindOneDtoType>[] =
		[
			{
				icon: EditIcon,
				label: t('Tahrirlash'),
				onClick: (row) => onEdit(row?.id),
			},
			{
				icon: Trash2,
				label: t("O'chirish"),
				variant: 'destructive',
				onClick: (row) => onDelete(row?.id),
			},
		];

	return [
		{
			accessorKey: 'label',
			header: t('Maydon nomi'),
			width: 200,
			cellId: '0',
		},
		{
			accessorKey: 'type',
			header: t('Turi'),
			width: 150,
			cellId: '1',
			cell: ({ row }) => {
				const orginalType = row.original.type;
				return foundDefinitionType(orginalType)?.label;
			},
		},
		{
			accessorKey: 'required',
			header: t('Majburiy maydon sifatida belgilanganmi'),
			cell: ({ row }) => {
				return row.original.required ? t('Ha') : t('Yoq');
			},
			width: 200,
			cellId: '2',
		},
		{
			accessorKey: 'is_active',
			header: t('Aktiv maydon sifatida belgilanganmi'),
			cell: ({ row }) => {
				return row.original.is_active ? t('Ha') : t('Yoq');
			},
			width: 200,
			cellId: '3',
		},
		{
			accessorKey: 'created_at',
			header: t('Yaratilgan sana'),
			cell: ({ row }) => {
				return formatDateLocal(row.original.created_at);
			},
			width: 150,
			cellId: '4',
		},
		{
			accessorKey: 'target_entity',
			header: t("Biriktirilgan bo'lim"),
			cell: ({ row }) => {
				const originalTargetEntity = row.original.target_entity;
				return foundTargetEntity(originalTargetEntity)?.label;
			},
			width: 200,
			cellId: '5',
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			width: 100,
			cellId: '6',
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} variant="inline" actions={inlineActions} />
				);
			},
		},
	];
}
