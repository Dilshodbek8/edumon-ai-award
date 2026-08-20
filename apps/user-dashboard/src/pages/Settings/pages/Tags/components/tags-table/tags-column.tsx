import { PermissionAction, PermissionType } from '@esm-front/shared';
import {
	type DataTableAction,
	DataTableActions,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TTags } from '@esm-front/shared/types';
import PermissionChecker from '@user-dashboard/components/permission-handler/permissionChecker';
import { EditIcon, Trash2Icon } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { retrieveTagTypeChoices } from '../../constants/retrieve-tag-type-choices';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeleteTag } from '../../hooks/useDeleteTag';

interface TagsColumnProps {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export const TagsColumn = ({ setOpen }: TagsColumnProps) => {
	const [, setId] = useQueryState('id', parseAsString);

	const { deleteTagById } = useDeleteTag();

	const updateTag = (id: string) => {
		setOpen(true);
		setId(id);
	};

	const { t } = useTranslation();

	const tagTypeOptions = retrieveTagTypeChoices(t);

	const canUpdateTag = PermissionChecker({
		action: PermissionAction.UPDATE,
		type: PermissionType.TAGS,
	});
	const canDeleteTag = PermissionChecker({
		action: PermissionAction.DELETE,
		type: PermissionType.TAGS,
	});

	const inlineActions: DataTableAction<TTags>[] = [
		...(canUpdateTag
			? [
					{
						icon: EditIcon,
						onClick: (row: TTags) => updateTag(row.id),
						label: t('Tahrirlash'),
					},
				]
			: []),
		...(canDeleteTag
			? [
					{
						icon: Trash2Icon,
						label: t("O'chirish"),
						onClick: (row: TTags) => deleteTagById(row.id),
						variant: 'destructive' as const,
					},
				]
			: []),
	];

	const columns: ExtendedColumnDef<TTags, string[]>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
			width: 30,
			cell: ({ row }) => row.index + 1,
		},
		{
			accessorKey: 'tagName',
			header: t('Nomi'),
			cellId: '1',
			width: 200,
		},
		{
			accessorKey: 'type',
			header: t('Turi'),
			cellId: '2',
			width: 200,
			cell: ({ row }) => {
				return (
					<p className="capitalize">
						{
							tagTypeOptions?.find((option) => option.value === row?.original?.type)
								?.label
						}
					</p>
				);
			},
		},
		{
			accessorKey: 'color',
			cellId: '3',
			width: 100,
			header: t('Rangi'),
			cell: ({ row }) => {
				return (
					<div
						style={{ background: row.original.color }}
						className="h-5 w-5 rounded-full "
					>
						&nbsp;
					</div>
				);
			},
		},
		{
			accessorKey: 'actions',
			header: () => <span className="block text-center">{t('Amallar')}</span>,
			width: 100,
			cellId: '4',
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DataTableActions row={row} actions={inlineActions} variant="inline" />
				);
			},
		},
	];

	return {
		columns,
	};
};
