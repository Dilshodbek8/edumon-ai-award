import { useTranslationHook } from '@esm-front/shared/hooks';
import type { PermissionEntity } from '@esm-front/shared';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@esm-front/shared-ui';
import { ACTIONS_ICON_SIZE, scopeOptions } from '@esm-front/shared/variables';
import type { ColumnDef } from '@tanstack/react-table';
import { MoreVertical, Pen, Trash2 } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { useDeletePermissionGroup } from '../../hooks/useDeletePermissionGroup';

interface PermissionGroupProps {
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function permissionGroupColumns({ setOpen }: PermissionGroupProps) {
	const { t } = useTranslation();

	const { translate } = useTranslationHook();
	const [, setId] = useQueryState('id', parseAsString);

	const { handleDeletePermissionGroup } = useDeletePermissionGroup();

	const handleUpdatePermissionGroup = (groupId: string) => {
		setOpen(true);
		setId(groupId);
	};

	const scope = scopeOptions(t);

	const columns: ColumnDef<PermissionEntity>[] = [
		{
			accessorKey: 'name_uz',
			header: t('Nomi'),
			cell: ({ row }) => {
				return <p>{translate(row?.original, 'name')}</p>;
			},
		},
		{
			accessorKey: 'scope',
			header: t('Qamrovi'),
			cell: ({ row }) => {
				return scope.find((option) => option.value === row?.original.scope)?.label;
			},
		},

		{
			header: t('Amallar'),
			id: 'actions',
			cell: ({ row }) => {
				return (
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<MoreVertical size={ACTIONS_ICON_SIZE} color="hsl(var(--foreground))" />
						</DropdownMenuTrigger>
						<DropdownMenuContent className="bg-background">
							<DropdownMenuItem
								className="flex cursor-pointer gap-2"
								onClick={() => handleUpdatePermissionGroup(row.original.id)}
							>
								<Pen size={ACTIONS_ICON_SIZE} />
								{t('Tahrirlash')}
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={() => handleDeletePermissionGroup(row?.original?.id)}
								className="flex cursor-pointer gap-2 text-red-500 hover:bg-destructive/10 hover:text-destructive"
							>
								<Trash2 size={ACTIONS_ICON_SIZE} />
								{t("O'chirish")}
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				);
			},
		},
	];

	return {
		columns,
	};
}
