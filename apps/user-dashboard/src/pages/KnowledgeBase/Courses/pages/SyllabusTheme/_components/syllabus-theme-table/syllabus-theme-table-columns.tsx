import { usePagination } from '@esm-front/shared/hooks';
import {
	Badge,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
	EllipsesText,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { SyllabusThemeType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	capitalize,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { Minus, MoreVerticalIcon, Pen, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDeleteSyllabusTheme } from '../../hooks/useDeleteSyllabusTheme';
import { useHandleUpdateSyllabusTheme } from '../../hooks/useHandleUpdateSyllabusTheme';

export const SyllabusThemeTableColumns = (courseId?: string) => {
	const { t } = useTranslation();

	const { page, take } = usePagination();

	const { handleDeleteSyllabusThemeById } = useDeleteSyllabusTheme();

	const { handleUpdateSyllabusTheme } = useHandleUpdateSyllabusTheme(courseId);

	const columns: ExtendedColumnDef<SyllabusThemeType, string[]>[] = [
		{
			cellId: '0',
			accessorKey: 'order',
			header: 'Nº',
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
			accessorKey: 'name',
			cellId: '1',
			width: 300,
			header: t('Mavzu'),
			cell: ({ row }) => <EllipsesText name={row?.original?.name} />,
		},
		{
			accessorKey: 'with_homework',
			width: 150,
			cell: ({ row }) => {
				if (row.original.with_homework) {
					return <Badge className="bg-green-500 text-white">{t('Mavjud')}</Badge>;
				}
				return <Badge className="bg-red-500 text-white">{t('Mavjud emas')}</Badge>;
			},
			cellId: '2',
			header: t('Uyga vazifa'),
		},
		{
			accessorKey: 'homeworks',
			cellId: '3',
			width: 150,
			cell: ({ row }) => {
				if (row?.original?.homeworks?.length === 0) return <Minus />;
				return (
					<div>
						{capitalize(
							row?.original?.homeworks ? row?.original?.homeworks[0]?.type : '',
						)}
					</div>
				);
			},
			header: t('Uyga vazifa turi'),
		},
		{
			accessorKey: 'actions',
			header: t('Amallar'),
			cellId: '4',
			width: 150,
			fixed: 'right',
			cell: ({ row }) => {
				return (
					<DropdownMenu>
						<DropdownMenuTrigger
							asChild
							onClick={(event) => event?.stopPropagation()}
						>
							<div className="flex h-8 w-8 items-center justify-center rounded-lg p-0 hover:bg-transparent">
								<MoreVerticalIcon
									size={ACTIONS_ICON_SIZE}
									color="hsl(var(--foreground))"
								/>
							</div>
						</DropdownMenuTrigger>
						<DropdownMenuContent className="w-full max-w-lg rounded-lg">
							<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
							<DropdownMenuItem
								className="flex cursor-pointer gap-2"
								onClick={(e) => {
									e.stopPropagation();
									handleUpdateSyllabusTheme(row?.original.id);
								}}
							>
								<Pen size={ACTIONS_ICON_SIZE} />
								{t('Tahrirlash')}
							</DropdownMenuItem>
							<DropdownMenuItem
								onClick={(e) => {
									e.stopPropagation();
									handleDeleteSyllabusThemeById(row?.original.id);
								}}
								className="flex cursor-pointer gap-2 text-red-500 hover:bg-destructive/10 hover:text-destructive"
							>
								<Trash2Icon size={ACTIONS_ICON_SIZE} />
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
};
